import { useEffect, useState } from 'react';
import { Code2, Eye, FileCode2, ImagePlus, Link2, Sparkles, X } from 'lucide-react';
import { GameCategory, GameItem } from '../types';
import { PRESET_THUMBNAILS } from '../data/seedGames';
import { NewGamePayload } from '../store/usePortalStore';
import { isSafeHttpUrl, isSafeThumbnailUrl, STARTER_HTML_GAME_TEMPLATE } from '../utils/security';
import { GameThumbnail } from './GameThumbnail';

const UPLOAD_CATEGORIES: GameCategory[] = [
  'Action',
  'Racing',
  'Puzzle',
  'Arcade',
  '3D',
  'Multiplayer',
  'Strategy',
  'Sports',
];

interface UploadModalProps {
  open: boolean;
  editingGame?: GameItem | null;
  onClose: () => void;
  onSubmit: (payload: NewGamePayload, editingId?: string) => void;
}

export function UploadModal({ open, editingGame, onClose, onSubmit }: UploadModalProps) {
  const [title, setTitle] = useState('');
  const [developer, setDeveloper] = useState('');
  const [category, setCategory] = useState<GameCategory>('Action');
  const [tagsText, setTagsText] = useState('');
  const [thumbnail, setThumbnail] = useState(PRESET_THUMBNAILS[0].src);
  const [customThumbUrl, setCustomThumbUrl] = useState('');
  const [sourceType, setSourceType] = useState<'html-code' | 'embed-url'>('html-code');
  const [embedUrl, setEmbedUrl] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [description, setDescription] = useState('');
  const [controls, setControls] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingGame) {
      setTitle(editingGame.title);
      setDeveloper(editingGame.developer);
      setCategory(editingGame.category);
      setTagsText(editingGame.tags.join(', '));
      setThumbnail(editingGame.thumbnail);
      const isPreset = PRESET_THUMBNAILS.some((p) => p.src === editingGame.thumbnail);
      setCustomThumbUrl(isPreset ? '' : editingGame.thumbnail);
      setSourceType(editingGame.sourceType === 'embed-url' ? 'embed-url' : 'html-code');
      setEmbedUrl(editingGame.embedUrl || '');
      setHtmlCode(editingGame.htmlCode || '');
      setDescription(editingGame.description);
      setControls(editingGame.controls);
    } else {
      setTitle('');
      setDeveloper('');
      setCategory('Arcade');
      setTagsText('');
      setThumbnail(PRESET_THUMBNAILS[2].src);
      setCustomThumbUrl('');
      setSourceType('html-code');
      setEmbedUrl('');
      setHtmlCode('');
      setDescription('');
      setControls('');
    }
    setPreviewOpen(false);
    setError('');
  }, [open, editingGame]);

  if (!open) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a PNG, JPG, GIF, or WebP image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Thumbnail image must be smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && isSafeThumbnailUrl(reader.result)) {
        setThumbnail(reader.result);
        setCustomThumbUrl('');
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleHtmlFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.html') && !file.name.toLowerCase().endsWith('.htm')) {
      setError('Select a single-file .html or .htm game file.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setError('HTML game file must be smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setHtmlCode(reader.result);
        setSourceType('html-code');
        if (!title) {
          setTitle(file.name.replace(/\.(html|htm)$/i, '').replace(/[-_]+/g, ' '));
        }
        setError('');
      }
    };
    reader.readAsText(file);
  };

  const canPreview =
    (sourceType === 'html-code' && htmlCode.trim().length >= 20) ||
    (sourceType === 'embed-url' && isSafeHttpUrl(embedUrl));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError('Enter a game title (at least 2 characters).');
      return;
    }
    if (developer.trim().length < 2) {
      setError('Enter your developer or studio name.');
      return;
    }
    const resolvedThumb = customThumbUrl.trim() || thumbnail;
    if (!isSafeThumbnailUrl(resolvedThumb)) {
      setError('Provide a valid http/https image URL, select a preset, or upload an image file.');
      return;
    }
    if (sourceType === 'embed-url') {
      if (!isSafeHttpUrl(embedUrl)) {
        setError('Enter a valid https:// or http:// HTML5 embed URL.');
        return;
      }
    } else {
      if (htmlCode.trim().length < 20) {
        setError('Paste your single-file HTML/JS game code (or click "Insert Starter Game").');
        return;
      }
    }
    if (description.trim().length < 10) {
      setError('Write a brief description (at least 10 characters).');
      return;
    }

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);

    onSubmit(
      {
        title,
        developer,
        category,
        tags,
        thumbnail: resolvedThumb,
        sourceType,
        embedUrl: sourceType === 'embed-url' ? embedUrl : undefined,
        htmlCode: sourceType === 'html-code' ? htmlCode : undefined,
        description,
        controls,
      },
      editingGame?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D10]/85 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-[#14181F] border border-[#232933] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[#232933] shrink-0">
          <div>
            <h2 id="upload-modal-title" className="text-lg sm:text-xl font-extrabold text-[#F9FAFB]">
              {editingGame ? 'Edit Published Game' : 'Publish a Game'}
            </h2>
            <p className="text-xs text-[#9CA3AF] mt-0.5">
              Publish instantly to the NexusPlay catalog — saved locally in your browser.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#0B0D10] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {/* Core Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Game Title *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Reflex Pulse"
                maxLength={60}
                className="w-full h-10 px-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Developer / Studio Name *</span>
              <input
                type="text"
                value={developer}
                onChange={(e) => setDeveloper(e.target.value)}
                placeholder="e.g. LimeForge Indie"
                maxLength={50}
                className="w-full h-10 px-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Category *</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GameCategory)}
                className="w-full h-10 px-3 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] focus:outline-none focus:border-[#A3E635]"
              >
                {UPLOAD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Tags (comma-separated)</span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Reflex, Casual, High Score"
                className="w-full h-10 px-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
              />
            </label>
          </div>

          {/* Thumbnail Picker */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#D1D5DB]">Thumbnail Artwork (16:9)</span>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A3E635] hover:text-[#BEF264] cursor-pointer">
                <ImagePlus className="w-3.5 h-3.5" />
                Upload File
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)] gap-4 items-start">
              <div className="aspect-video rounded-lg overflow-hidden bg-[#0B0D10] border border-[#232933]">
                <GameThumbnail src={customThumbUrl.trim() || thumbnail} alt="Thumbnail preview" />
              </div>

              <div className="space-y-2.5">
                <input
                  type="text"
                  value={customThumbUrl}
                  onChange={(e) => setCustomThumbUrl(e.target.value)}
                  placeholder="Paste image URL (https://...) or pick a preset below"
                  className="w-full h-9 px-3 rounded-lg bg-[#0B0D10] border border-[#232933] text-xs text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
                />
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {PRESET_THUMBNAILS.slice(0, 6).map((preset) => {
                    const selected = !customThumbUrl.trim() && thumbnail === preset.src;
                    return (
                      <button
                        type="button"
                        key={preset.id}
                        onClick={() => {
                          setThumbnail(preset.src);
                          setCustomThumbUrl('');
                        }}
                        title={preset.label}
                        className={`aspect-video rounded overflow-hidden border-2 transition-colors cursor-pointer ${
                          selected ? 'border-[#A3E635]' : 'border-transparent hover:border-[#4B5563]'
                        }`}
                      >
                        <GameThumbnail src={preset.src} alt={preset.label} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Game Source Toggle */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#D1D5DB]">Game Source *</span>
              <div className="flex items-center p-1 rounded-lg bg-[#0B0D10] border border-[#232933]">
                <button
                  type="button"
                  onClick={() => setSourceType('html-code')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    sourceType === 'html-code'
                      ? 'bg-[#A3E635] text-[#0B0D10]'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  HTML/JS Code
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType('embed-url')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    sourceType === 'embed-url'
                      ? 'bg-[#A3E635] text-[#0B0D10]'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Embed URL
                </button>
              </div>
            </div>

            {sourceType === 'html-code' ? (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA3AF]">
                  <span>Runs safely inside an isolated sandboxed iframe.</span>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-1 text-[#A3E635] hover:text-[#BEF264] font-semibold cursor-pointer whitespace-nowrap">
                      <FileCode2 className="w-3.5 h-3.5" />
                      Import .html File
                      <input
                        type="file"
                        accept=".html,.htm,text/html"
                        onChange={handleHtmlFileUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setHtmlCode(STARTER_HTML_GAME_TEMPLATE);
                        if (!title) setTitle('Reflex Pulse');
                        if (!developer) setDeveloper('Your Studio');
                        if (!description) {
                          setDescription('Fast-paced 20-second target clicking challenge built as a single-file HTML5 game.');
                        }
                        if (!controls) {
                          setControls('Click or tap lime targets as quickly as possible before the countdown hits zero.');
                        }
                      }}
                      className="inline-flex items-center gap-1 text-[#F59E0B] hover:text-[#FBBF24] font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Insert Starter Game
                    </button>
                  </div>
                </div>
                <textarea
                  value={htmlCode}
                  onChange={(e) => setHtmlCode(e.target.value)}
                  rows={7}
                  placeholder="<!DOCTYPE html><html>...</html>"
                  className="w-full p-3 rounded-lg bg-[#0B0D10] border border-[#232933] font-mono text-xs text-[#A3E635] placeholder-[#4B5563] focus:outline-none focus:border-[#A3E635] resize-y"
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <input
                  type="url"
                  value={embedUrl}
                  onChange={(e) => setEmbedUrl(e.target.value)}
                  placeholder="https://example.com/my-html5-game/index.html"
                  className="w-full h-10 px-3.5 rounded-lg bg-[#0B0D10] border border-[#232933] font-mono text-xs text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635]"
                />
                <p className="text-[11px] text-[#6B7280]">
                  Only http:// and https:// URLs are permitted. Ensure the target host allows iframe embedding.
                </p>
              </div>
            )}

            {/* Live Test Preview Toggle */}
            <div className="pt-1 space-y-2">
              <button
                type="button"
                disabled={!canPreview}
                onClick={() => setPreviewOpen((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#232933] bg-[#0B0D10] text-[#F9FAFB] hover:border-[#A3E635] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5 text-[#A3E635]" />
                {previewOpen ? 'Hide Test Preview' : 'Test Game Live'}
              </button>

              {previewOpen && canPreview && (
                <div className="w-full aspect-video rounded-xl overflow-hidden border border-[#A3E635]/60 bg-[#0B0D10]">
                  {sourceType === 'html-code' ? (
                    <iframe
                      title="Live Game Test Preview"
                      srcDoc={htmlCode}
                      sandbox="allow-scripts allow-pointer-lock"
                      referrerPolicy="no-referrer"
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <iframe
                      title="Live Embed Test Preview"
                      src={embedUrl.trim()}
                      sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms"
                      referrerPolicy="no-referrer"
                      allow="fullscreen; gamepad"
                      className="w-full h-full border-0"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Description & Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Description *</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={500}
                placeholder="Tell players what makes your game fun..."
                className="w-full p-3 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635] resize-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D1D5DB]">Controls / Instructions</span>
              <textarea
                value={controls}
                onChange={(e) => setControls(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="e.g. Use WASD or Arrow keys to move, Space to jump."
                className="w-full p-3 rounded-lg bg-[#0B0D10] border border-[#232933] text-sm text-[#F9FAFB] placeholder-[#6B7280] focus:outline-none focus:border-[#A3E635] resize-none"
              />
            </label>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#7F1D1D]/30 border border-[#EF4444]/60 text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 border-t border-[#232933] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold text-[#9CA3AF] hover:text-[#F9FAFB] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-lg bg-[#A3E635] text-[#0B0D10] text-sm font-bold hover:bg-[#BEF264] transition-colors cursor-pointer"
            >
              {editingGame ? 'Save Changes' : 'Publish Game'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
