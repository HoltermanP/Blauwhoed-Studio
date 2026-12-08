import { useCallback, useEffect, useState } from "react";
import {
  type CachedImage,
  getCachedImage,
  imageKey,
  floorKey,
  interiorKey,
  listImageKeys,
  setCachedImage,
  deleteCachedImage,
} from "../lib/imageCache";
import { fetchStoredImages, hideStoredImages, uploadImage } from "../lib/imageApi";

export type LibraryState = Record<string, CachedImage | undefined>;

/** Per key wint het nieuwste beeld; bij gelijke tijd de latere bron. */
function newest(...sources: LibraryState[]): LibraryState {
  const result: LibraryState = {};
  for (const source of sources) {
    for (const [k, img] of Object.entries(source)) {
      if (img && img.createdAt >= (result[k]?.createdAt ?? 0)) result[k] = img;
    }
  }
  return result;
}

export function useImageLibrary() {
  const [library, setLibrary] = useState<LibraryState>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local: LibraryState = {};
      for (const k of await listImageKeys()) {
        local[k] = (await getCachedImage(k)) ?? undefined;
      }
      // Eerst tonen wat er lokaal is, daarna de database erbij.
      if (!cancelled) setLibrary((prev) => ({ ...local, ...prev }));

      // Beelden die nog niet in de database staan alsnog uploaden.
      for (const [k, img] of Object.entries(local)) {
        if (!img || img.uploaded || !img.dataUrl.startsWith("data:")) continue;
        try {
          await uploadImage(k, img);
          await setCachedImage(k, { ...img, uploaded: true });
          local[k] = { ...img, uploaded: true };
        } catch (err) {
          console.warn(`Uploaden van ${k} mislukt`, err);
        }
      }

      let stored: LibraryState = {};
      try {
        stored = await fetchStoredImages();
      } catch (err) {
        console.warn("Database niet bereikbaar", err);
      }
      if (!cancelled) {
        setLibrary((prev) => newest(local, stored, prev));
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveImage = useCallback(
    async (styleId: string, sceneIndex: number, img: CachedImage, stored: boolean) => {
      const k = imageKey(styleId, sceneIndex);
      // Alleen lokaal bewaren als de database het niet heeft.
      if (!stored) await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeImage = useCallback(
    async (styleId: string, sceneIndex: number) => {
      const k = imageKey(styleId, sceneIndex);
      await hideStoredImages(k);
      await deleteCachedImage(k);
      setLibrary((prev) => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
    },
    []
  );

  const getImage = useCallback(
    (styleId: string, sceneIndex: number) => {
      return library[imageKey(styleId, sceneIndex)];
    },
    [library]
  );

  const saveFloor = useCallback(
    async (styleId: string, typeCode: string, img: CachedImage, stored: boolean) => {
      const k = floorKey(styleId, typeCode);
      // Alleen lokaal bewaren als de database het niet heeft.
      if (!stored) await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeFloor = useCallback(
    async (styleId: string, typeCode: string) => {
      const k = floorKey(styleId, typeCode);
      await hideStoredImages(k);
      await deleteCachedImage(k);
      setLibrary((prev) => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
    },
    []
  );

  const getFloor = useCallback(
    (styleId: string, typeCode: string) => {
      return library[floorKey(styleId, typeCode)];
    },
    [library]
  );

  const saveInterior = useCallback(
    async (styleId: string, typeCode: string, img: CachedImage, stored: boolean) => {
      const k = interiorKey(styleId, typeCode);
      // Alleen lokaal bewaren als de database het niet heeft.
      if (!stored) await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeInterior = useCallback(
    async (styleId: string, typeCode: string) => {
      const k = interiorKey(styleId, typeCode);
      await hideStoredImages(k);
      await deleteCachedImage(k);
      setLibrary((prev) => {
        const next = { ...prev };
        delete next[k];
        return next;
      });
    },
    []
  );

  const getInterior = useCallback(
    (styleId: string, typeCode: string) => {
      return library[interiorKey(styleId, typeCode)];
    },
    [library]
  );

  return {
    library,
    loaded,
    saveImage,
    removeImage,
    getImage,
    saveFloor,
    removeFloor,
    getFloor,
    saveInterior,
    removeInterior,
    getInterior,
  };
}

export type ImageLibrary = ReturnType<typeof useImageLibrary>;
