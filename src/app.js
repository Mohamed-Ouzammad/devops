const express = require("express");
const app = express();

/*
================================
1. Health Check
================================
*/
app.get("/health", (req, res) => {
  res.status(200).json({
    service: "Temperature Monitor API",
    status: "RUNNING"
  });
});

/*
================================
2. API Analyse Température
================================
*/
app.get("/api/temperature", (req, res) => {

  const temperature = Number(req.query.temp);
  const minLimit = Number(req.query.min);
  const maxLimit = Number(req.query.max);

  if (!Number.isFinite(temperature) || !Number.isFinite(minLimit) || !Number.isFinite(maxLimit)) {
    return res.status(400).json({
      error: "Les paramètres doivent être des nombres valides."
    });
  }

  if (minLimit > maxLimit) {
    return res.status(400).json({
      error: "La limite minimum ne peut pas être supérieure à la limite maximum."
    });
  }

  let state = "NORMAL";
  let alert = false;

  if (temperature < minLimit) {
    state = "TEMP_BASSE";
    alert = true;
  }

  if (temperature > maxLimit) {
    state = "TEMP_HAUTE";
    alert = true;
  }

  res.json({
    temperature,
    state,
    alert
  });

});


/*
================================
3. Interface Web de Monitoring
================================
*/
app.get("/", (req, res) => {

  res.send(`

<!DOCTYPE html>
<html lang="fr">

<head>
<meta charset="UTF-8">
<title>Dashboard Température</title>

<style>

body{
font-family: Arial;
background:#e5e7eb;
display:flex;
justify-content:center;
align-items:center;
height:100vh;
margin:0;
}

.dashboard{
background:white;
width:800px;
padding:25px;
border-radius:8px;
box-shadow:0 5px 20px rgba(0,0,0,0.15);
}

h1{
text-align:center;
}

.temperature{
font-size:70px;
text-align:center;
margin:20px 0;
}

.ok{
color:green;
}

.alert{
color:red;
}

.controls{
display:flex;
gap:20px;
justify-content:center;
margin-bottom:20px;
}

.log{
background:#111827;
color:#22c55e;
font-family:monospace;
padding:10px;
height:180px;
overflow:auto;
}

</style>

</head>

<body>

<div class="dashboard">

<h1>Supervision Température</h1>

<div class="controls">

<label>MIN
<input type="number" id="min" value="2">
</label>

<label>MAX
<input type="number" id="max" value="11">
</label>

</div>

<div id="temperature" class="temperature">--.- °C</div>

<div class="log" id="log"></div>

</div>

<script>

function log(message){

const box = document.getElementById("log");
const line = document.createElement("div");

const time = new Date().toLocaleTimeString();

line.textContent = "[" + time + "] " + message;

box.prepend(line);

}

async function readSensor(){

const min = document.getElementById("min").value;
const max = document.getElementById("max").value;

const simulatedTemp = (Math.random()*20 - 5).toFixed(1);

try{

const response = await fetch("/api/temperature?temp=" + simulatedTemp + "&min=" + min + "&max=" + max);
const data = await response.json();

const display = document.getElementById("temperature");

display.textContent = data.temperature + " °C";

if(data.alert){

display.className = "temperature alert";
log("ALERTE -> température " + data.state);

}else{

display.className = "temperature ok";
log("Température normale : " + data.temperature + "°C");

}

}catch(err){

log("Erreur connexion capteur");

}

}

setInterval(readSensor,3000);

</script>

</body>
</html>

`);
});


module.exports = app;