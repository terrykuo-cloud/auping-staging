/* Explicit opt-in for previously unowned native video players. No document click interception. */
(()=>{'use strict';
for(const video of document.querySelectorAll('video[data-auping-video-owner="native-v1"]')){
 if(video.dataset.aupingNativeBound)continue;
 video.dataset.aupingNativeBound='1';video.controls=true;video.playsInline=true;video.preload='metadata';
 const wrap=video.closest('[class*="Video_VideoInner"],.js-paragraphs-video')||video.parentElement;
 const overlay=wrap.querySelector('[class*="Video_VideoPreview__"]');
 const play=overlay?.querySelector('button');
 const toggle=wrap.querySelector('[class*="Video_VideoPauseButton"]');
 const legacy=wrap.querySelector('.video-front');if(legacy)legacy.style.display='none';
 const status=document.createElement('p');status.hidden=true;status.setAttribute('role','status');status.textContent='影片暫時無法載入，請稍後再試。';wrap.append(status);
 const reveal=()=>{if(overlay){overlay.hidden=true;overlay.style.setProperty('display','none','important');}status.hidden=true;};
 const update=()=>{if(toggle){toggle.setAttribute('aria-label',video.paused?'播放影片':'暫停影片');toggle.setAttribute('aria-pressed',String(!video.paused));}};
 const start=()=>{status.hidden=true;if(video.error)video.load();video.play().then(reveal).catch(()=>{status.hidden=false;});};
 if(play){play.type='button';play.addEventListener('click',start);}
 else if(overlay){overlay.hidden=true;overlay.style.setProperty('display','none','important');}
 if(toggle){toggle.type='button';toggle.addEventListener('click',()=>video.paused?start():video.pause());}
 video.addEventListener('playing',reveal);video.addEventListener('play',update);video.addEventListener('pause',update);
 video.addEventListener('error',()=>{status.hidden=false;});
 // Pausing does not restore a blocking cover; native seeking/audio/fullscreen stay accessible.
 update();
 if(video.autoplay){video.muted=true;video.play().catch(()=>{video.controls=true;});}
}
})();
