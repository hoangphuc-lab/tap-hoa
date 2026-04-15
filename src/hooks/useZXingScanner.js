import { useEffect, useRef, useState, useCallback } from 'react';
import { BrowserMultiFormatReader, BarcodeFormat } from '@zxing/browser';

/**
 * Hook sử dụng ZXing để quét mã vạch chuyên nghiệp
 * Hỗ trợ EAN-13, EAN-8, UPC-A, UPC-E, Code 128, Code 39
 */
export function useZXingScanner(onDetected, active) {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const lastDetectedRef = useRef('');
  const debounceTimerRef = useRef(null);

  const stopScanning = useCallback(() => {
    if (readerRef.current) {
      readerRef.current.stopContinuousDecode();
      readerRef.current = null;
    }
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    setIsScanning(false);
  }, []);

  useEffect(() => {
    if (!active) {
      stopScanning();
      return;
    }

    let cancelled = false;

    const startScanning = async () => {
      try {
  // Tạo reader với formats tùy chỉnh
        const reader = new BrowserMultiFormatReader();
        reader.timeBetweenDecodingAttempts = 200; // Giảm thờigian giữa các lần thử
        readerRef.current = reader;

        // Tìm camera sau (back camera)
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');

        let selectedDeviceId = null;

        // Ưu tiên camera sau
        const backCamera = videoDevices.find(d =>
          d.label.toLowerCase().includes('back') ||
          d.label.toLowerCase().includes('rear') ||
          d.label.toLowerCase().includes('environment')
        );

        if (backCamera) {
          selectedDeviceId = backCamera.deviceId;
        } else if (videoDevices.length > 0) {
          // Nếu không tìm thấy camera sau, dùng camera cuối (thường là camera sau trên mobile)
          selectedDeviceId = videoDevices[videoDevices.length - 1].deviceId;
        }

        if (cancelled) return;

        // Bắt đầu decode từ video
        await reader.decodeFromVideoDevice(
          selectedDeviceId,
          videoRef.current,
          (result, err) => {
            if (cancelled) return;

            if (result) {
              const code = result.getText();

              // Debounce: tránh đọc cùng một mã nhiều lần
              if (code === lastDetectedRef.current) return;

              lastDetectedRef.current = code;
              onDetected(code);

              // Reset sau 2 giây
              debounceTimerRef.current = setTimeout(() => {
                lastDetectedRef.current = '';
              }, 2000);
            }

            // Xử lý lỗi (không dừng quét)
            if (err && err.name !== 'NotFoundException') {
              console.log('Scan error:', err);
            }
          }
        );

        setIsScanning(true);
        setError('');
      } catch (err) {
        console.error('Camera/Scanner error:', err);
        if (!cancelled) {
          let msg = 'Không thể khởi động camera.';
          if (err.name === 'NotAllowedError') {
            msg = 'Quyền camera bị từ chối. Vui lòng cấp quyền trong Cài đặt > Safari > Camera.';
          } else if (err.name === 'NotFoundError') {
            msg = 'Không tìm thấy camera. Vui lòng kiểm tra thiết bị.';
          } else if (err.name === 'NotReadableError') {
            msg = 'Camera đang được sử dụng bởi ứng dụng khác.';
          } else if (err.name === 'SecurityError') {
            msg = 'Lỗi bảo mật. Hãy đảm bảo sử dụng HTTPS hoặc localhost.';
          }
          setError(msg);
        }
      }
    };

    startScanning();

    return () => {
      cancelled = true;
      stopScanning();
    };
  }, [active, onDetected, stopScanning]);

  return { videoRef, error, isScanning };
}
