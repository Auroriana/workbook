(function(){const b=document.getElementById('chat-trk');if(!b)return;
b.onclick=()=>{appData.settings.pillChats=!trackOn();persistLocal();SmartScheduleManager.paintChats();SmartScheduleManager.evaluate();showToast(trackOn()?'Chat tracker on.':'Chat tracker off.')}})();
