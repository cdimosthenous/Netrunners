let scanner=null;
let availableCameras = [];
let isScanning = false;
let cameraIndex=0;

function initScanner(){
    if(scanner){
        return;
    }
}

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
    if(availableCameras.length === 0){
        availableCameras = await Instascan.Camera.getCameras();
    }
    if(availableCameras.length > 0){
        cameraIndex=0;
        alert(cameraIndex);
        scanner.start(availableCameras[0]);
        isScanning = true;
        updateScannerUI();
    }
    else{
        console.error("No cameras found.");
        alert("No cameras found.");
    }
    }catch (e) {
        console.error("No cameras found.");
        alert("No cameras found.");
    }
}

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


