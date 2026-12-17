import { startBackground } from './background';
import { startPopupBounce } from './popupBounce';
import { startGlowifySettings } from './settings';
import { startWindowControls } from './windowControls';
import { startVersionNotice } from './versionNotice';

function boot(): void {
  startBackground();
  startPopupBounce();
  startWindowControls();
  startVersionNotice();
  void startGlowifySettings();
}

export default function start(): void {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
}
