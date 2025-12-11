import React, { useRef, useEffect } from "react";
import {
    BarcodeScannerResultWithSize,
    BarcodeScannerViewConfiguration, CameraInfo,
    IBarcodeScannerHandle,
} from "scanbot-web-sdk/@types";

import SBSDKService, { ContainerId } from "../service/SBSDKService";
import SBSDKPage from "../subviews/SBSDKPage";

export default function BarcodeScannerPage() {

    const handle = useRef<IBarcodeScannerHandle | null>(null);
    const [toast, setToast] = React.useState<string | undefined>(undefined);
    const [cameras, setCameras] = React.useState<CameraInfo[]>([]);
    const [selectedCamera, setSelectedCamera] = React.useState<string | undefined>();

    const onBarcodesDetected = (result: BarcodeScannerResultWithSize) => {

        let text = "";
        result.barcodes.forEach((barcode) => {
            text += `${barcode.text} (${barcode.format})\n`;
        });
        setToast(text);
    };

    useEffect(() => {

        async function load() {
            await SBSDKService.initialize();

            const config: BarcodeScannerViewConfiguration = {
                containerId: ContainerId.BarcodeScanner,
                onBarcodesDetected: onBarcodesDetected,
                scannerConfiguration: {
                    returnBarcodeImage: true,
                }
            };

            const scanner = await SBSDKService.SDK.createBarcodeScanner(config);
            handle.current = scanner;

            const cams = await scanner.fetchAvailableCameras();
            setCameras(cams);

            const active = scanner.getActiveCameraInfo();
            setSelectedCamera(active?.deviceId);
        }

        load().then(() => {
            console.log("Scanbot SDK Barcode Scanner is ready!");
        });

        return () => {
            // If the component unmounts, and the scanner has been initialized, dispose the SDK scanner instance
            handle.current?.dispose();
        }
    }, []);

    const handleCameraChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
        const deviceId = e.target.value;
        setSelectedCamera(deviceId);

        // SBSDK: update the running scanner
        handle.current?.switchCamera(deviceId);
    };

    return (
        <>
            <h2>Select Camera</h2>
            <select value={selectedCamera} onChange={handleCameraChange}>
                {cameras.map(cam => (
                    <option key={cam.deviceId} value={cam.deviceId}>
                        {cam.label || "Unnamed Camera"}
                    </option>
                ))}
            </select>
            <SBSDKPage title={"Barcode Scanner"} containerId={ContainerId.BarcodeScanner} toast={{ text: toast }} />
        </>
    );
}
