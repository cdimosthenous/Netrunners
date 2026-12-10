let scanner=null;
let availableCameras = [];
let isScanning = false;
let cameraIndex=0;

function initScanner(){
    if(scanner){
        return;
    }
}

// Configures the QR code scanner settings

const opts = {
    continuous: true,
    video: document.getElementById('preview'),
    mirror: true,
    captureImage: false,
    backgroundScan: true,
    refractoryPeriod: 5000,
    scanPeriod: 1
}

scanner = new Instascan.Scanner(opts);

// Displays the content of a successfully scanned QR code

scanner.addListener('scan', function (content) {
    console.log(content);
    document.getElementById("content").textContent = content;
});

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

// Start or stop the QR code scanner when the button is pressed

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
        // Retrieve the available cameras if they have not already been loaded.
        if(availableCameras.length === 0){
            availableCameras = await Instascan.Camera.getCameras();
        }

        // Start scanning using the first available camera

        if(availableCameras.length > 0){
            cameraIndex=0;
            alert(cameraIndex);
            scanner.start(availableCameras[0]);
            isScanning = true;
            updateScannerUI();
        }

        // Catch missing camera errors

        else{
            console.error("No cameras found.");
            alert("No cameras found.");
        }
    }catch (e) {
        console.error("No cameras found.");
        alert("No cameras found.");
    }
}

// Here we cycle through the available cameras and returns to the first when necesary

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


