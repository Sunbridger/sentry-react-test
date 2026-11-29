/** 模拟上传接口：相同延迟，保证两个并发提交的回调按注册顺序执行 */
export function uploadTask(
  taskId: string,
  delayMs: number,
): Promise<{ taskId: string }> {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ taskId }), delayMs)
  })
}
