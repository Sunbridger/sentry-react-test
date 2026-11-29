import { AbortErrorDemo } from './AbortErrorDemo'
import { AggregateErrorDemo } from './AggregateErrorDemo'
import { AsyncAwaitDemo } from './AsyncAwaitDemo'
import { BusinessErrorDemo } from './BusinessErrorDemo'
import { CaptureExceptionDemo } from './CaptureExceptionDemo'
import { CaptureMessageDemo } from './CaptureMessageDemo'
import { CheckoutRaceDemo } from './CheckoutRaceDemo'
import { DataCloneErrorDemo } from './DataCloneErrorDemo'
import { DomExceptionDemo } from './DomExceptionDemo'
import { Fetch500Demo } from './Fetch500Demo'
import { FetchTimeoutDemo } from './FetchTimeoutDemo'
import { JsonParseErrorDemo } from './JsonParseErrorDemo'
import { NetworkFailureDemo } from './NetworkFailureDemo'
import { NonErrorRejectionDemo } from './NonErrorRejectionDemo'
import { ProfileCacheDemo } from './ProfileCacheDemo'
import { QuotaExceededErrorDemo } from './QuotaExceededErrorDemo'
import { RangeErrorDemo } from './RangeErrorDemo'
import { ReactCrashDemo } from './ReactCrashDemo'
import { ReferenceErrorDemo } from './ReferenceErrorDemo'
import { RenderErrorDepth1Demo } from './RenderErrorDepth1Demo'
import { RenderErrorDepth2Demo } from './RenderErrorDepth2Demo'
import { RenderErrorDepth3Demo } from './RenderErrorDepth3Demo'
import { RenderErrorDepth4Demo } from './RenderErrorDepth4Demo'
import { ResourceErrorDemo } from './ResourceErrorDemo'
import { StackOverflowDemo } from './StackOverflowDemo'
import { SyncErrorDemo } from './SyncErrorDemo'
import { TimeoutErrorDemo } from './TimeoutErrorDemo'
import { TypeErrorDemo } from './TypeErrorDemo'
import { UnhandledRejectionDemo } from './UnhandledRejectionDemo'
import { UploadDoubleSubmitDemo } from './UploadDoubleSubmitDemo'
import { URIErrorDemo } from './URIErrorDemo'
import { WorkerErrorDemo } from './WorkerErrorDemo'

/**
 * 四层真实组件嵌套，每层用 Fragment 包装，不影响网格布局。
 * 每层的渲染期异常组件用于对比 Sentry componentStack 的深度。
 */
export function Level1() {
  return (
    <>
      <SyncErrorDemo />
      <UnhandledRejectionDemo />
      <TimeoutErrorDemo />
      <CaptureExceptionDemo />
      <RenderErrorDepth1Demo />
      <Level2 />
    </>
  )
}

function Level2() {
  return (
    <>
      <CaptureMessageDemo />
      <ReactCrashDemo />
      <Fetch500Demo />
      <ResourceErrorDemo />
      <RenderErrorDepth2Demo />
      <Level3 />
    </>
  )
}

function Level3() {
  return (
    <>
      <JsonParseErrorDemo />
      <BusinessErrorDemo />
      <NonErrorRejectionDemo />
      <StackOverflowDemo />
      <RenderErrorDepth3Demo />
      <Level4 />
    </>
  )
}

function Level4() {
  return (
    <>
      <DomExceptionDemo />
      <AsyncAwaitDemo />
      <FetchTimeoutDemo />
      <RenderErrorDepth4Demo />
      <TypeErrorDemo />
      <ReferenceErrorDemo />
      <RangeErrorDemo />
      <URIErrorDemo />
      <AggregateErrorDemo />
      <NetworkFailureDemo />
      <DataCloneErrorDemo />
      <QuotaExceededErrorDemo />
      <WorkerErrorDemo />
      <AbortErrorDemo />
      <CheckoutRaceDemo />
      <ProfileCacheDemo />
      <UploadDoubleSubmitDemo />
    </>
  )
}
