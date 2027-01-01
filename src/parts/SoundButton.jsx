// Sits at the bottom right of every place.
import { useState } from 'react';
import { SoundIcon } from './Icons.jsx';
import { setSound, soundIsOn } from '../lib/sounds.js';

export default function SoundButton({ covered }) {
  const [on, setOn] = useState(soundIsOn);
  return (
    <button type="button" id="sound" className={'arrow' + (on ? '' : ' off')} inert={covered} aria-label={on ? 'Turn sounds off' : 'Turn sounds on'} title={on ? 'Sounds are on' : 'Sounds are off'}
      onClick={() => { setSound(!on); setOn(!on); }}>
      <SoundIcon />
    </button>
  );
}
