'use client'

import { Button } from '@winandwin/ui'
import { useEffect, useRef, useState } from 'react'
import { Modal } from './_ui/modal'
import type { Lang } from './_ui/text'
import type { CouponsText } from './text'

interface Detector {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>
}
interface DetectorClass {
  new (options: { formats: string[] }): Detector
  getSupportedFormats: () => Promise<string[]>
}

const getDetectorClass = () => (window as unknown as { BarcodeDetector?: DetectorClass }).BarcodeDetector

/** True only where the browser itself reads QR codes from the camera. */
export function useCanScan() {
  const [canScan, setCanScan] = useState(false)
  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) return
    getDetectorClass()
      ?.getSupportedFormats()
      .then((formats) => setCanScan(formats.includes('qr_code')), () => {})
  }, [])
  return canScan
}

export function CodeScanner({
  t,
  lang,
  onCode,
  onClose,
}: { t: CouponsText; lang: Lang; onCode: (value: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [denied, setDenied] = useState(false)
  const onCodeRef = useRef(onCode)
  onCodeRef.current = onCode

  useEffect(() => {
    let stream: MediaStream | undefined
    let timer: ReturnType<typeof setInterval> | undefined
    let stopped = false

    async function start() {
      const DetectorClass = getDetectorClass()
      const video = videoRef.current
      if (!DetectorClass || !video) return
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      if (stopped) {
        stop()
        return
      }
      video.srcObject = stream
      await video.play()
      const detector = new DetectorClass({ formats: ['qr_code'] })
      timer = setInterval(async () => {
        // A frame that cannot be read is normal: the next one follows
        const [found] = await detector.detect(video).catch(() => [])
        if (found && !stopped) {
          stopped = true
          onCodeRef.current(found.rawValue)
        }
      }, 200)
    }

    function stop() {
      stopped = true
      clearInterval(timer)
      for (const track of stream?.getTracks() ?? []) track.stop()
    }

    start().catch(() => {
      if (!stopped) setDenied(true)
    })
    return stop
  }, [])

  return (
    <Modal
      title={t.scanTitle}
      lang={lang}
      onClose={onClose}
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          {t.back}
        </Button>
      }
    >
      <p role={denied ? 'alert' : undefined}>{denied ? t.scanDenied : t.scanHelp}</p>
      {!denied && (
        <div className="relative mt-4 aspect-square overflow-hidden rounded-xl bg-foreground">
          <video ref={videoRef} muted playsInline className="size-full object-cover" />
          <div aria-hidden="true" className="absolute inset-[18%] rounded-2xl border-4 border-white" />
        </div>
      )}
    </Modal>
  )
}
