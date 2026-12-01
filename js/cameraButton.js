let scanner=null;
let availableCameras = [];
let isScanning = false;
let cameraIndex = 0;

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
    document.getElementById("content").innerHTML = content;
});

function updateScannerUI(){
    const button= document.getElementById("scanQRCode")
    const video= document.getElementById("preview")

    if(isScanning){
        button.textContent="Stop Scanner";
        video.style.display = "block";
    }

    else{
        button.textContent="Start Scanner";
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
        await switchCameras(0);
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

async function switchCameras(newIndex){
    if(availableCameras.length ===0)
        return;

    cameraIndex = (newIndex + availableCameras.length) % availableCameras.length;
    const chosenCamera = availableCameras[cameraIndex];

    if(isScanning){
        await scanner.stop();
    }

    await scanner.start(chosenCamera);
    isScanning=true;
    updateScannerUI();
}

async function nextCamera(){
    await switchCameras(cameraIndex+1);
}

async function previousCamera(){
    await switchCameras(cameraIndex-1);
}

