import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import './book3d.css';

const coverPalettes = [
  { cover: '#203c35', spine: '#152b27', ink: '#f8f0da', accent: '#c9a85f' },
  { cover: '#9c4f3d', spine: '#713529', ink: '#fff1dd', accent: '#e9bd83' },
  { cover: '#314c73', spine: '#213453', ink: '#f8efd9', accent: '#c6a878' },
  { cover: '#c6a876', spine: '#94784e', ink: '#392d21', accent: '#785f3d' },
  { cover: '#66516e', spine: '#483750', ink: '#fff4e7', accent: '#d7b9a2' },
  { cover: '#424c42', spine: '#2d352e', ink: '#fbf4e5', accent: '#b8ba88' },
];

function paletteIndex(title: string) {
  let hash = 0;
  for (const character of title) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return Math.abs(hash) % coverPalettes.length;
}

export interface Book3DProps {
  title: string;
  author?: string;
  coverUrl?: string | null;
  href?: string;
  subtitle?: string;
  category?: string;
  meta?: string;
  badge?: string;
  className?: string;
  coverColor?: string;
  spineColor?: string;
  layout?: 'grid' | 'list' | 'hero';
}

export function Book3D({
  title,
  author,
  coverUrl,
  href,
  subtitle,
  category,
  meta,
  badge,
  className = '',
  coverColor,
  spineColor,
  layout = 'grid',
}: Book3DProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const palette = coverPalettes[paletteIndex(title)];
  const style = {
    '--book-cover-color': coverColor || palette.cover,
    '--book-spine-color': spineColor || palette.spine,
    '--book-cover-ink': palette.ink,
    '--book-cover-accent': palette.accent,
  } as CSSProperties;
  const design = paletteIndex(title) + 1;
  const showFallback = !coverUrl || imageFailed;

  const cardClass = `book3d-card ${layout === 'list' ? 'is-list' : ''} ${layout === 'hero' ? 'is-hero' : ''} ${className}`;
  const content = <>
    <span className="book3d-stage" aria-hidden="true">
      <span className="book3d-object">
        <span className="book3d-back" />
        <span className="book3d-pages" />
        <span className="book3d-page-edge book3d-page-right" />
        <span className="book3d-page-edge book3d-page-top" />
        <span className="book3d-page-edge book3d-page-bottom" />
        <span className="book3d-spine"><i>{title}</i></span>
        <span className="book3d-front">
          {showFallback ? <span className={`book3d-cover-art is-design-${design}`}>
            <small>HARVEYBOOK · THƯ VIỆN</small>
            <strong>{title}</strong>
            {subtitle && <em>{subtitle}</em>}
            <span className="book3d-art-mark" />
            <b>{author || 'Tác giả đang cập nhật'}</b>
          </span> : <img className="book3d-cover-image" src={coverUrl} alt="" loading="lazy" onError={() => setImageFailed(true)} />}
          <span className="book3d-cover-sheen" />
        </span>
      </span>
    </span>
    <span className="book3d-copy">
      {category && <span className="book3d-category">{category}</span>}
      <strong className="book3d-title">{title}</strong>
      {author && <span className="book3d-author">{author}</span>}
      {meta && <span className="book3d-meta">{meta}</span>}
      {badge && <span className="book3d-badge">{badge}</span>}
    </span>
  </>;

  return href
    ? <Link className={cardClass} style={style} to={href}>{content}</Link>
    : <div aria-label={`Bìa sách ${title}`} className={cardClass} role="img" style={style}>{content}</div>;
}
