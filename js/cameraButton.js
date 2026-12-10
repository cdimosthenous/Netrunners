// Scanner, camera list and scanner state
let scanner=null;
let availableCameras = [];
let isScanning = false;
let cameraIndex=0;

// Does nothing if scanner already exists
function initScanner(){
    if(scanner){
        return;
    }
}

// Scanner settings

const opts = {
    continuous: true,
    video: document.getElementById('preview'),
    mirror: true,
    captureImage: false,
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1
}

// Create the scanner
scanner = new Instascan.Scanner(opts);

// Show the scanned QR code text

scanner.addListener('scan', function (content) {
    console.log(content);
    document.getElementById("content").textContent = content;
});

// Updates button text and video display
function updateScannerUI(){
    const button= document.getElementById("scanQRCode")
    const video= document.getElementById("preview")

    if(isScanning){
        button.textContent="Stop Scanner";
        video.style.display = "block";
    }

    else{
        button.textContent="Scan QR Code";
        video.style.display="none";
    }
}

// Start or stop scanner on button press

async function scanButton(){
    initScanner();
    const contentBox=document.getElementById("content");

    if(isScanning){
        scanner.stop();
        isScanning = false;
        updateScannerUI();
        return;
    }

    try{
        // Load the cameras only once
        if(availableCameras.length === 0){
            availableCameras = await Instascan.Camera.getCameras();
        }

        // Start with the first camera

        if(availableCameras.length > 0){
            cameraIndex=0;
            alert(cameraIndex);
            scanner.start(availableCameras[0]);
            isScanning = true;
            updateScannerUI();
        }

        // Show error if no camera

        else{
            console.error("No cameras found.");
            alert("No cameras found.");
        }
    }catch (e) {
        console.error("No cameras found.");
        alert("No cameras found.");
    }
}

// Go to the next camera, then repeat

function switchCamera(){
    if(cameraIndex < availableCameras.length-1){
        cameraIndex++;
    }
    else{
        cameraIndex=0;
    }

    let camera = availableCameras[cameraIndex];

    scanner.start(camera);
}


