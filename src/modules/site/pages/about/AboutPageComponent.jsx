"use client";

import React, {
  useContext,
  useMemo,
  useCallback,
  useState,
} from "react";

import { LanguageContext } from "@/components/contexts/LanguageContext";
import useData from "@/hooks/useData";
import useFont from "@/hooks/useFont";
import LoadingAnimation from "@/components/animations/LoadingAnimation";
import AlertInfo from "@/components/alerts/AlertInfo";
import TwoColumnDetailSection from "@/modules/site/layouts/TwoColumnDetailSection";
import ImageZoomModal from "@/components/images/ImageZoomModal";
import PDFViewerButton from "@/components/buttons/PDFViewerButton";
import { aboutConfig } from "@/config/aboutConfig";
import Reveal from "@/modules/site/components/animations/SiteReveal";

// UI Text Configuration
const UI_TEXT = {
  loadingError: { en: "Connection Failed", cn: "连接失败" },
  systemError: { en: "System temporarily unavailable", cn: "系统暂时不可用" },
  tryAgain: { en: "Try Again", cn: "重试" },
  noData: { en: "No about data available", cn: "暂无关于数据" },
};

// Portfolio PDF configuration.
// URL and author come from the About records the manager edits: `pdf_url` and
// `artist` on the language-matched record.
const PDF_CONFIG = {
  buttonText: { cn: "查看作品集", en: "View Portfolio" },
  titleCn: "作品集",
  titleEn: "Portfolio",
  year: "",
};

const AboutPageComponent = ({ initialAbout } = {}) => {
  const { isCn } = useContext(LanguageContext);
  const { fontFamily } = useFont();

  // Image zoom modal state
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [zoomedImageUrl, setZoomedImageUrl] = useState(null);
  const [zoomedImageTitle, setZoomedImageTitle] = useState("");

  // Data fetching
  const { data = [], isLoading, error, refetch } = useData(
    aboutConfig?.api?.endpoints?.list,
    null,
    isCn,
    initialAbout ? { initialData: [initialAbout] } : undefined
  );

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  // Filter data by language
  const filteredByLang = useMemo(() => {
    try {
      if (!data?.length) return [];
      return data.filter((item) =>
        isCn ? item?.language === "CN" : item?.language === "EN"
      );
    } catch (err) {
      console.warn("Error filtering data by language:", err);
      return [];
    }
  }, [data, isCn]);

  const aboutItem = useMemo(() => {
    try {
      return filteredByLang[0] || data[0] || {};
    } catch (err) {
      console.warn("Error getting about item:", err);
      return {};
    }
  }, [filteredByLang, data]);

  // Image zoom handlers
  const handleImageClick = useCallback((imageUrl, title = "") => {
    setZoomedImageUrl(imageUrl);
    setZoomedImageTitle(title);
    setIsImageZoomed(true);
  }, []);

  const handleCloseZoom = useCallback(() => {
    setIsImageZoomed(false);
    setZoomedImageUrl(null);
    setZoomedImageTitle("");
  }, []);

  // Portfolio PDF: only the About record can provide this.
  const portfolioUrl = aboutItem?.pdf_url || "";

  // Author names for the PDF cover come from the About records themselves.
  const pdfAuthorCn = useMemo(
    () => String(data?.find((x) => x?.language === "CN")?.artist || "").trim(),
    [data]
  );
  const pdfAuthorEn = useMemo(
    () => String(data?.find((x) => x?.language === "EN")?.artist || "").trim(),
    [data]
  );

  const PDFButtonComponent = portfolioUrl ? (
    <PDFViewerButton
      pdfUrl={portfolioUrl}
      buttonText={PDF_CONFIG.buttonText}
      titleCn={PDF_CONFIG.titleCn}
      titleEn={PDF_CONFIG.titleEn}
      authorCn={pdfAuthorCn}
      authorEn={pdfAuthorEn}
      year={PDF_CONFIG.year}
      fontFamily={fontFamily}
      isCn={isCn}
    />
  ) : null;

  // Loading state
  if (isLoading) {
    return <LoadingAnimation isLoading={true} />;
  }

  // Error handling
  if (error) {
    return (
      <AlertInfo
        message={isCn ? UI_TEXT.loadingError.cn : UI_TEXT.loadingError.en}
        subMessage={isCn ? UI_TEXT.systemError.cn : UI_TEXT.systemError.en}
        buttonText={isCn ? UI_TEXT.tryAgain.cn : UI_TEXT.tryAgain.en}
        messageCn={UI_TEXT.loadingError.cn}
        subMessageCn={UI_TEXT.systemError.cn}
        buttonTextCn={UI_TEXT.tryAgain.cn}
        onBack={handleRetry}
        isCn={isCn}
      />
    );
  }

  // No data state
  if (!data?.length && !error) {
    return (
      <AlertInfo
        message={isCn ? UI_TEXT.noData.cn : UI_TEXT.noData.en}
        isCn={isCn}
      />
    );
  }

  // Main render — centered responsive layout
  return (
    <div
      className="font-mono min-h-screen scrollbar-thin-black"
      style={{
        fontFamily,
        backgroundColor: "var(--color-bg)",
        color: "var(--color-fg)",
      }}
    >
      {/* Centered container for responsive layout */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* The portrait and the copy enter together: one clip-and-settle, not a
            cascade, so the page still reads as a document rather than a slide. */}
        <Reveal effect="image">
        <TwoColumnDetailSection
          dataItem={aboutItem}
          twoColumnMode={true}
          showCoverImage={true}
          showContentSection={true}
          fieldConfig={{
            coverImage: {
              field: "portrait_image_url",
              titleField: "caption",
              defaultUrl: "/no-image.png",
            },
            sections: [
              {
                id: "mainHeading",
                field: "caption",
                type: "heading",
                style: {
                  color: "var(--color-fg)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: 700,
                  lineHeight: "1.3",
                  margin: 0,
                  letterSpacing: "-0.02em",
                },
              },
              {
                id: "introduction",
                field: "introductions",
                type: "array",
                style: {
                  color: "var(--color-fg)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: 400,
                  lineHeight: "1.8",
                },
                itemStyle: {
                  textAlign: "justify",
                  lineHeight: 1.8,
                  fontSize: "var(--font-size-sm)",
                  margin: "0 0 16px 0",
                  color: "var(--color-fg)",
                },
              },
            ],
          }}
          onImageClick={handleImageClick}
          contentSectionProps={{
            paddingTop: "20px",
          }}
          additionalRightContent={PDFButtonComponent}
        />
        </Reveal>
      </div>

      {/* Image Zoom Modal */}
      <ImageZoomModal
        isOpen={isImageZoomed}
        onClose={handleCloseZoom}
        imageUrl={zoomedImageUrl}
        title={zoomedImageTitle || aboutItem?.caption || "About Image"}
        content={aboutItem}
      />
    </div>
  );
};

export default AboutPageComponent;
