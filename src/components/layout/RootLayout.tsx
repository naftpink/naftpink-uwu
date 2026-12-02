import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import {
  ClipboardCopy,
  Copy,
  Download,
  FileCode2,
  Film,
  FolderArchive,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useUwu } from '../../context/UwuContext';
import {
  STORAGE_KEYS,
  downloadUwuBackup,
  parseUwuBackup,
  readLocalStorage,
  writeLocalStorage,
} from '../../lib/storage';
import { FORMAT_SPECS } from '../../tools/optimizer/types';
import { ASPECT_RATIOS } from '../../tools/slides/types';
import {
  TOOL_REGISTRY,
  getToolIdFromPathname,
  getToolPathById,
  isValidToolId,
} from '../../types/app';
import { type CommandItem, CommandPalette } from '../ui/CommandPalette';
import { ToastViewport } from '../ui/Toast';
import { Sidebar, ToolIcon } from './Sidebar';
import { TopBar } from './TopBar';

export function RootLayout() {
  const {
    slideStudio,
    screenshotTool,
    imageOptimizer,
    codeCard,
    svgStudio,
    videoLoop,
    slideStudioRef,
    screenshotStudioRef,
    optimizerStudioRef,
    codeCardStudioRef,
    svgStudioRef,
    videoLoopStudioRef,
    toasts,
    notify,
  } = useUwu();

  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const activeToolId = getToolIdFromPathname(pathname);

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    readLocalStorage<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED, false),
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.ACTIVE_TOOL, activeToolId);
  }, [activeToolId]);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.SIDEBAR_COLLAPSED, sidebarCollapsed);
  }, [sidebarCollapsed]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleExportBackup = useCallback(() => {
    downloadUwuBackup({
      app: 'uwu',
      version: 1,
      exportedAt: new Date().toISOString(),
      activeToolId,
      tools: {
        slides: slideStudio.state,
        screenshot: screenshotTool.settings,
        optimizer: imageOptimizer.settings,
        codeCard: codeCard.state,
        svgStudio: svgStudio.state,
        videoLoop: videoLoop.settings,
      },
    });
    notify('Exported .uwu.json backup', 'success');
  }, [
    activeToolId,
    codeCard.state,
    imageOptimizer.settings,
    notify,
    screenshotTool.settings,
    slideStudio.state,
    svgStudio.state,
    videoLoop.settings,
  ]);

  const handleTriggerImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      try {
        const text = await file.text();
        const backup = parseUwuBackup(text);
        if (backup.tools.slides) {
          slideStudio.replaceState(backup.tools.slides);
        }
        if (backup.tools.screenshot) {
          screenshotTool.replaceSettings(backup.tools.screenshot);
        }
        if (backup.tools.optimizer) {
          imageOptimizer.replaceSettings(backup.tools.optimizer);
        }
        if (backup.tools.codeCard) {
          codeCard.replaceState(backup.tools.codeCard);
        }
        if (backup.tools.svgStudio) {
          svgStudio.replaceState(backup.tools.svgStudio);
        }
        if (backup.tools.videoLoop) {
          videoLoop.replaceSettings(backup.tools.videoLoop);
        }
        if (isValidToolId(backup.activeToolId)) {
          void navigate({ to: getToolPathById(backup.activeToolId) });
        }
        notify(`Imported backup from ${file.name}`, 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Could not import .uwu.json';
        notify(msg, 'error');
      }
    },
    [codeCard, imageOptimizer, navigate, notify, screenshotTool, slideStudio, svgStudio, videoLoop],
  );

  const handleResetDeck = useCallback(() => {
    slideStudio.resetDeck();
    notify('Deck reset to starter template', 'info');
  }, [notify, slideStudio]);

  const commandItems = useMemo<CommandItem[]>(() => {
    const toolItems: CommandItem[] = TOOL_REGISTRY.map((tool) => ({
      id: `tool:${tool.id}`,
      label: tool.name,
      group: 'Tools',
      keywords: [
        tool.shortName,
        tool.description,
        tool.id === 'slides'
          ? 'markdown carousel deck'
          : tool.id === 'screenshot'
            ? 'paste clipboard frame macos'
            : tool.id === 'code-card'
              ? 'shiki syntax diff gif code snippet'
              : tool.id === 'svg-studio'
                ? 'svg icon vector tsx react minify sanitize'
                : tool.id === 'video-loop'
                  ? 'video mp4 webm mov gif loop trim recording'
                  : 'exif compress webp jpeg png strip',
      ],
      icon: <ToolIcon toolId={tool.id} className="w-4 h-4" />,
      onSelect: () => {
        void navigate({ to: tool.path });
      },
    }));

    let actionItems: CommandItem[] = [];
    if (activeToolId === 'slides') {
      actionItems = [
        {
          id: 'action:export-png',
          label: 'Export PNG (Current Slide)',
          group: 'Actions',
          keywords: ['download', 'image', 'slide'],
          icon: <Download className="w-4 h-4" />,
          onSelect: () => {
            void slideStudioRef.current?.exportCurrentPng();
          },
        },
        {
          id: 'action:export-zip',
          label: 'Export All (.ZIP)',
          group: 'Actions',
          keywords: ['archive', 'download', 'deck', 'all slides'],
          icon: <FolderArchive className="w-4 h-4" />,
          onSelect: () => {
            void slideStudioRef.current?.exportAllZip();
          },
        },
        {
          id: 'action:reset-deck',
          label: 'Reset Deck',
          group: 'Actions',
          keywords: ['clear', 'default', 'restore'],
          icon: <RotateCcw className="w-4 h-4" />,
          onSelect: handleResetDeck,
        },
      ];
    } else if (activeToolId === 'screenshot') {
      actionItems = [
        {
          id: 'action:copy-mockup-png',
          label: 'Copy PNG to Clipboard',
          group: 'Actions',
          keywords: ['copy', 'clipboard', 'mockup', 'screenshot'],
          icon: <ClipboardCopy className="w-4 h-4" />,
          onSelect: () => {
            void screenshotStudioRef.current?.copyPng();
          },
        },
        {
          id: 'action:download-mockup-png',
          label: 'Download Mockup PNG',
          group: 'Actions',
          keywords: ['download', 'export', 'png', 'screenshot'],
          icon: <Download className="w-4 h-4" />,
          onSelect: () => {
            void screenshotStudioRef.current?.downloadPng();
          },
        },
        {
          id: 'action:clear-screenshot',
          label: 'Clear Screenshot',
          group: 'Actions',
          keywords: ['remove', 'reset', 'image'],
          icon: <Trash2 className="w-4 h-4" />,
          onSelect: () => {
            screenshotStudioRef.current?.clearImage();
          },
        },
      ];
    } else if (activeToolId === 'code-card') {
      actionItems = [
        {
          id: 'action:code-card-copy-png',
          label: 'Copy Code Card PNG (2x)',
          group: 'Actions',
          keywords: ['copy', 'clipboard', 'png', 'code'],
          icon: <ClipboardCopy className="w-4 h-4" />,
          onSelect: () => {
            void codeCardStudioRef.current?.copyPng();
          },
        },
        {
          id: 'action:code-card-download-png',
          label: 'Download Code Card PNG (2x)',
          group: 'Actions',
          keywords: ['download', 'export', 'png', 'code'],
          icon: <Download className="w-4 h-4" />,
          onSelect: () => {
            void codeCardStudioRef.current?.downloadPng();
          },
        },
        {
          id: 'action:code-card-download-gif',
          label: 'Download Animated GIF',
          group: 'Actions',
          keywords: ['gif', 'animate', 'export', 'diff', 'focus'],
          icon: <Film className="w-4 h-4" />,
          onSelect: () => {
            void codeCardStudioRef.current?.downloadGif();
          },
        },
        {
          id: 'action:code-card-reset',
          label: 'Reset Code Snippet',
          group: 'Actions',
          keywords: ['reset', 'default', 'clear'],
          icon: <RotateCcw className="w-4 h-4" />,
          onSelect: () => {
            codeCardStudioRef.current?.resetCard();
          },
        },
      ];
    } else if (activeToolId === 'svg-studio') {
      actionItems = [
        {
          id: 'action:svg-copy-tsx',
          label: 'Copy React TSX Component',
          group: 'Actions',
          keywords: ['tsx', 'react', 'component', 'copy', 'svg'],
          icon: <FileCode2 className="w-4 h-4" />,
          onSelect: () => {
            void svgStudioRef.current?.copyTsx();
          },
        },
        {
          id: 'action:svg-copy-markup',
          label: 'Copy Sanitized SVG',
          group: 'Actions',
          keywords: ['copy', 'svg', 'minify', 'clean'],
          icon: <Copy className="w-4 h-4" />,
          onSelect: () => {
            void svgStudioRef.current?.copySvg();
          },
        },
        {
          id: 'action:svg-export-png',
          label: 'Export Transparent PNG',
          group: 'Actions',
          keywords: ['download', 'png', 'raster', 'icon'],
          icon: <Download className="w-4 h-4" />,
          onSelect: () => {
            void svgStudioRef.current?.exportPng();
          },
        },
        {
          id: 'action:svg-reset',
          label: 'Reset SVG Sample',
          group: 'Actions',
          keywords: ['reset', 'default'],
          icon: <RotateCcw className="w-4 h-4" />,
          onSelect: () => {
            svgStudioRef.current?.resetSvg();
          },
        },
      ];
    } else if (activeToolId === 'video-loop') {
      actionItems = [
        {
          id: 'action:video-encode-gif',
          label: 'Convert & Download Looping GIF',
          group: 'Actions',
          keywords: ['gif', 'encode', 'download', 'convert', 'loop'],
          icon: <Film className="w-4 h-4" />,
          onSelect: () => {
            void videoLoopStudioRef.current?.encodeAndDownload();
          },
        },
        {
          id: 'action:video-clear',
          label: 'Clear Loaded Video',
          group: 'Actions',
          keywords: ['clear', 'remove', 'video'],
          icon: <Trash2 className="w-4 h-4" />,
          onSelect: () => {
            videoLoopStudioRef.current?.clearVideo();
          },
        },
      ];
    } else {
      actionItems = [
        {
          id: 'action:optimizer-download-zip',
          label: 'Download All Optimized (.ZIP)',
          group: 'Actions',
          keywords: ['zip', 'archive', 'batch', 'export'],
          icon: <FolderArchive className="w-4 h-4" />,
          onSelect: () => {
            void optimizerStudioRef.current?.downloadAllZip();
          },
        },
        {
          id: 'action:optimizer-clear',
          label: 'Clear Image Batch',
          group: 'Actions',
          keywords: ['clear', 'remove', 'reset'],
          icon: <Trash2 className="w-4 h-4" />,
          onSelect: () => {
            optimizerStudioRef.current?.clearAll();
          },
        },
      ];
    }

    const backupItems: CommandItem[] = [
      {
        id: 'backup:export',
        label: 'Export .uwu.json Backup',
        group: 'Backup',
        keywords: ['save', 'json', 'local'],
        icon: <Download className="w-4 h-4" />,
        onSelect: handleExportBackup,
      },
      {
        id: 'backup:import',
        label: 'Import .uwu.json Backup',
        group: 'Backup',
        keywords: ['load', 'restore', 'json'],
        icon: <Upload className="w-4 h-4" />,
        onSelect: handleTriggerImport,
      },
    ];

    return [...toolItems, ...actionItems, ...backupItems];
  }, [
    activeToolId,
    codeCardStudioRef,
    handleExportBackup,
    handleResetDeck,
    handleTriggerImport,
    navigate,
    optimizerStudioRef,
    screenshotStudioRef,
    slideStudioRef,
    svgStudioRef,
    videoLoopStudioRef,
  ]);

  const activeTool = TOOL_REGISTRY.find((t) => t.id === activeToolId) ?? TOOL_REGISTRY[0];

  const metaBadge = useMemo(() => {
    if (activeToolId === 'slides') {
      const ratioSpec = ASPECT_RATIOS[slideStudio.state.settings.aspectRatio];
      return `${ratioSpec.dimensionsLabel} · ${slideStudio.slides.length} ${
        slideStudio.slides.length === 1 ? 'slide' : 'slides'
      }`;
    }
    if (activeToolId === 'screenshot') {
      return screenshotTool.image
        ? `${screenshotTool.image.width}×${screenshotTool.image.height} · ${screenshotTool.settings.frameStyle}`
        : '⌘V / Drop image';
    }
    if (activeToolId === 'code-card') {
      return `${codeCard.state.settings.language} · ${codeCard.state.settings.mode} · ${codeCard.state.settings.gifFps} fps`;
    }
    if (activeToolId === 'svg-studio') {
      return `${svgStudio.state.settings.colorMode} · PNG ${svgStudio.state.settings.pngSize}px`;
    }
    if (activeToolId === 'video-loop') {
      return videoLoop.video
        ? `${videoLoop.video.width}×${videoLoop.video.height} · ${videoLoop.settings.maxWidth}px @ ${videoLoop.settings.fps} fps`
        : `${videoLoop.settings.maxWidth}px · ${videoLoop.settings.fps} fps`;
    }
    const formatLabel = FORMAT_SPECS[imageOptimizer.settings.format].label;
    return `${formatLabel} · ${imageOptimizer.settings.quality}% · ${imageOptimizer.items.length} ${
      imageOptimizer.items.length === 1 ? 'file' : 'files'
    }`;
  }, [
    activeToolId,
    codeCard.state.settings.gifFps,
    codeCard.state.settings.language,
    codeCard.state.settings.mode,
    imageOptimizer.items.length,
    imageOptimizer.settings.format,
    imageOptimizer.settings.quality,
    screenshotTool.image,
    screenshotTool.settings.frameStyle,
    slideStudio.slides.length,
    slideStudio.state.settings.aspectRatio,
    svgStudio.state.settings.colorMode,
    svgStudio.state.settings.pngSize,
    videoLoop.settings.fps,
    videoLoop.settings.maxWidth,
    videoLoop.video,
  ]);

  return (
    <div className="h-dvh w-screen overflow-hidden flex bg-[#0B0E14] text-[#F8FAFC]">
      <Sidebar
        tools={TOOL_REGISTRY}
        activeToolId={activeToolId}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleTriggerImport}
      />

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {activeTool ? (
          <TopBar
            activeTool={activeTool}
            metaBadge={metaBadge}
            onOpenCommandPalette={() => setPaletteOpen(true)}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        ) : null}

        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* Hidden file input for .uwu.json backup imports */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".uwu.json,.json,application/json"
        className="hidden"
        onChange={handleImportFileChange}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={commandItems}
      />

      <ToastViewport toasts={toasts} />
    </div>
  );
}
