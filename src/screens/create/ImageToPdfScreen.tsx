import React, { useRef, useState } from 'react';
import { FileText, ImagePlus, Plus, RotateCw, Trash2 } from 'lucide-react';
import {
  IMAGE_QUALITY_META,
  ImageQualityOption,
  MARGINS_META,
  MarginsOption,
  ORIENTATION_LABELS,
  OrientationOption,
  PAGE_SIZE_META,
  PageSizeOption,
  SelectedImage,
  StoredPdfRecord,
} from '../../data/models';
import {
  IMAGE_ACCEPT,
  filterValidImageFiles,
  getInvalidFileMessage,
} from '../../data/fileValidation';
import { usePaprivo } from '../../context/PaprivoContext';
import {
  OptionChipGroup,
  PrimaryActionButton,
  ResultBanner,
  SectionHeader,
} from '../../components/CommonComponents';
import { SavePdfDialog } from '../../components/SavePdfDialog';
import {
  CreatedPdfActions,
  ToolScaffold,
  readFileAsDataUrl,
} from '../../components/ToolScaffold';
import { createPdfFromImages } from '../../domain/pdfOperations';

export const ImageToPdfScreen: React.FC = () => {
  const { prefs, persistGeneratedPdf, downloadStoredPdf, showStatus } =
    usePaprivo();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>(
    prefs.default_page_size
  );
  const [orientation, setOrientation] = useState<OrientationOption>(
    prefs.default_orientation
  );
  const [margins, setMargins] = useState<MarginsOption>(prefs.default_margins);
  const [quality, setQuality] = useState<ImageQualityOption>(
    prefs.default_image_quality
  );
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdRecord, setCreatedRecord] = useState<StoredPdfRecord | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawFiles = Array.from(event.target.files ?? []);
    if (rawFiles.length === 0) return;
    const { valid, rejected } = filterValidImageFiles(rawFiles);
    setCreatedRecord(null);
    if (rejected.length > 0) {
      const msg = getInvalidFileMessage('image');
      setErrorMessage(msg);
      showStatus(msg);
    } else {
      setErrorMessage(null);
    }
    if (valid.length === 0) {
      event.target.value = '';
      return;
    }
    try {
      const additions: SelectedImage[] = [];
      for (const file of valid) {
        const dataUrl = await readFileAsDataUrl(file);
        additions.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          dataUrl,
          fileName: file.name,
          rotation: 0,
          mimeType: file.type || 'image/jpeg',
        });
      }
      setSelectedImages((prev) => [...prev, ...additions]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not load selected images'
      );
    } finally {
      event.target.value = '';
    }
  };

  const handleConfirmSave = async (fileName: string) => {
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const record = await createPdfFromImages({
        images: selectedImages,
        pageSize,
        orientation,
        margins,
        quality,
        outputFileName: fileName,
        removeMetadata: prefs.remove_metadata,
      });
      await persistGeneratedPdf(record);
      downloadStoredPdf(record);
      setCreatedRecord(record);
      setSaveDialogOpen(false);
    } catch (err) {
      setSaveDialogOpen(false);
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to create PDF'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolScaffold
      title="Image to PDF"
      bottomBar={
        createdRecord ? (
          <CreatedPdfActions record={createdRecord} />
        ) : (
          <PrimaryActionButton
            text={`Create PDF (${selectedImages.length} ${
              selectedImages.length === 1 ? 'Image' : 'Images'
            })`}
            icon={FileText}
            disabled={selectedImages.length === 0}
            isLoading={isProcessing}
            onClick={() => setSaveDialogOpen(true)}
            className="w-full"
          />
        )
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={IMAGE_ACCEPT}
        onChange={handleFilesSelected}
        className="hidden"
      />

      <div className="flex items-center justify-between px-4 py-1">
        <span className="text-[12px] font-semibold tracking-[0.04em] text-[var(--m3-on-surface-variant)]">
          Selected Images ({selectedImages.length})
        </span>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 text-[13px] font-medium text-[var(--m3-primary)] hover:bg-[var(--m3-surface-high)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Images</span>
        </button>
      </div>

      {selectedImages.length === 0 ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mx-4 mt-2 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-10 transition-colors hover:bg-[var(--m3-surface-high)]"
        >
          <ImagePlus className="h-10 w-10 text-[var(--m3-on-surface-variant)]" />
          <span className="mt-3 text-[15px] font-medium text-[var(--m3-on-surface)]">
            Tap to select images
          </span>
          <span className="mt-1 text-[12px] text-[var(--m3-on-surface-variant)]">
            Supported: JPG, JPEG, PNG, WEBP, HEIC, HEIF
          </span>
        </button>
      ) : (
        <div className="mt-2 space-y-2 px-4">
          {selectedImages.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl border border-[var(--m3-outline-variant)] bg-[var(--m3-surface)] p-2.5"
            >
              <div className="h-[52px] w-[52px] shrink-0 overflow-hidden rounded-xl bg-[var(--m3-surface-high)]">
                <img
                  src={item.dataUrl}
                  alt={item.fileName || `Image ${index + 1}`}
                  className="h-full w-full object-cover transition-transform duration-150"
                  style={{ transform: `rotate(${item.rotation}deg)` }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-medium text-[var(--m3-on-surface)]">
                  {item.fileName || `Image ${index + 1}`}
                </div>
                <div className="text-[12px] text-[var(--m3-on-surface-variant)] tabular-nums">
                  Rotation: {item.rotation}°
                </div>
              </div>
              <button
                type="button"
                aria-label="Rotate image"
                onClick={() => {
                  setCreatedRecord(null);
                  setSelectedImages((prev) =>
                    prev.map((img, i) =>
                      i === index
                        ? { ...img, rotation: (img.rotation + 90) % 360 }
                        : img
                    )
                  );
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
              >
                <RotateCw className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => {
                  setCreatedRecord(null);
                  setSelectedImages((prev) =>
                    prev.filter((_, i) => i !== index)
                  );
                }}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--m3-on-surface-variant)] hover:bg-[var(--m3-surface-high)] hover:text-[var(--m3-on-surface)]"
              >
                <Trash2 className="h-[18px] w-[18px]" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <SectionHeader title="Page Size" />
          <OptionChipGroup
            options={Object.values(PageSizeOption)}
            value={pageSize}
            onChange={(next) => {
              setPageSize(next);
              setCreatedRecord(null);
            }}
            getLabel={(opt) => PAGE_SIZE_META[opt].label}
          />
        </div>

        <div>
          <SectionHeader title="Orientation" />
          <OptionChipGroup
            options={Object.values(OrientationOption)}
            value={orientation}
            onChange={(next) => {
              setOrientation(next);
              setCreatedRecord(null);
            }}
            getLabel={(opt) => ORIENTATION_LABELS[opt]}
          />
        </div>

        <div>
          <SectionHeader title="Margins" />
          <OptionChipGroup
            options={Object.values(MarginsOption)}
            value={margins}
            onChange={(next) => {
              setMargins(next);
              setCreatedRecord(null);
            }}
            getLabel={(opt) => MARGINS_META[opt].label}
          />
        </div>

        <div>
          <SectionHeader title="Image Quality" />
          <OptionChipGroup
            options={Object.values(ImageQualityOption)}
            value={quality}
            onChange={(next) => {
              setQuality(next);
              setCreatedRecord(null);
            }}
            getLabel={(opt) => IMAGE_QUALITY_META[opt].label}
          />
        </div>
      </div>

      {errorMessage ? (
        <p className="px-4 pt-3 text-[13px] text-[var(--m3-error)]">
          {errorMessage}
        </p>
      ) : null}

      {createdRecord ? (
        <ResultBanner
          fileName={createdRecord.name}
          fileSizeBytes={createdRecord.size}
          pageCount={createdRecord.pageCount}
        />
      ) : null}

      <SavePdfDialog
        open={saveDialogOpen}
        defaultFileName={`Images_${Math.floor(Date.now() / 1000)}`}
        isSaving={isProcessing}
        onCancel={() => setSaveDialogOpen(false)}
        onConfirm={handleConfirmSave}
      />
    </ToolScaffold>
  );
};
