import React, {useState} from 'react';
import {Crown, Flame, Feather} from 'lucide-react';
import {getAvatarById} from '../data/avatars';

interface AvatarDisplayProps {
  avatarId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  highlighted?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

const ICON_SIZE_MAP = {
  xs: 15,
  sm: 18,
  md: 22,
  lg: 28,
  xl: 38,
};

export const AvatarDisplay: React.FC<AvatarDisplayProps> = ({
  avatarId,
  size = 'md',
  highlighted = false,
  className = '',
}) => {
  const avatar = getAvatarById(avatarId);
  const [imgFailed, setImgFailed] = useState(false);

  const ringClass = highlighted
    ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#0A0A0C]'
    : 'ring-1 ring-white/15';

  if (avatar.type === 'image' && avatar.src && !imgFailed) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full bg-[#121216] ${SIZE_MAP[size]} ${ringClass} ${className}`}
      >
        <img
          src={avatar.src}
          alt={`Avatar ${avatar.name}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover scale-[1.06]"
        />
      </div>
    );
  }

  const EmblemIcon =
    avatar.symbol === 'crown' ? Crown : avatar.symbol === 'dove' ? Feather : Flame;

  return (
    <div
      aria-label={`Avatar ${avatar.name}`}
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#231914] to-[#121216] text-amber-400 ${SIZE_MAP[size]} ${ringClass} ${className}`}
    >
      <EmblemIcon size={ICON_SIZE_MAP[size]} strokeWidth={1.8} />
    </div>
  );
};
