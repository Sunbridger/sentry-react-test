import * as Sentry from '@sentry/react'
import { uploadTask } from './uploadApi'
import type { UploadState } from './types'

const demoTag = {
  demo: 'sentry-react-test',
  scenario: 'upload-double-submit',
}

function createUploadState(): UploadState {
  return {
    tasks: [
      { id: 'task-1', name: 'invoice-2026-11.pdf', status: 'queued' },
      { id: 'task-2', name: 'contract.pdf', status: 'queued' },
    ],
    activePollers: 0,
    submits: 0,
  }
}

async function submitOnce(state: UploadState, submitId: string): Promise<void> {
  state.submits += 1
  state.activePollers += 1

  // 缺陷 1：按下标定位任务，两次快速提交会拿到同一个下标和任务
  const taskIndex = state.tasks.findIndex((task) => task.status === 'queued')
  const task = state.tasks[taskIndex]

  Sentry.addBreadcrumb({
    category: 'upload',
    message: '提交上传任务',
    data: {
      submitId,
      index: taskIndex,
      taskId: task?.id,
      activePollers: state.activePollers,
    },
  })

  await uploadTask(task.id, 120)

  // 缺陷 2：完成后按下标删除，第二次提交会误删后面的任务
  state.tasks.splice(taskIndex, 1)
  state.activePollers -= 1

  // 缺陷 3：进度回写仍使用旧下标，此时该位置已被前一个提交移除
  const next = state.tasks[taskIndex]
  next.status = 'done'

  Sentry.addBreadcrumb({
    category: 'upload',
    message: '上传完成并回写状态',
    data: {
      submitId,
      index: taskIndex,
      remaining: state.tasks.length,
      activePollers: state.activePollers,
    },
  })
}

/**
 * 隐蔽点：错误不是双击时发生，而是在两次异步回调按旧下标回写队列时暴露；
 * 前一次回调还会静默把别人的任务标记成 done。
 */
export async function runUploadDoubleSubmitScenario(): Promise<string> {
  const state = createUploadState()

  Sentry.addBreadcrumb({
    category: 'upload',
    message: '上传队列初始化',
    data: { tasks: state.tasks },
  })

  try {
    // 用户快速双击「提交」：两次提交共享同一份队列状态
    await Promise.all([
      submitOnce(state, 'submit-1'),
      submitOnce(state, 'submit-2'),
    ])
    return ''
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'upload' },
      extra: {
        tasks: state.tasks,
        activePollers: state.activePollers,
        submits: state.submits,
        note: '两次提交按下标操作同一队列，后一次回写时下标已越界；前一次还会误标其他任务',
      },
    })
  }
}
