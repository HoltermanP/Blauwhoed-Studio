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

export type LibraryState = Record<string, CachedImage | undefined>;

export function useImageLibrary() {
  const [library, setLibrary] = useState<LibraryState>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const keys = await listImageKeys();
      const entries: [string, CachedImage | undefined][] = [];
      for (const k of keys) {
        const v = await getCachedImage(k);
        entries.push([k, v ?? undefined]);
      }
      if (!cancelled) {
        setLibrary(Object.fromEntries(entries));
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveImage = useCallback(
    async (styleId: string, sceneIndex: number, img: CachedImage) => {
      const k = imageKey(styleId, sceneIndex);
      await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeImage = useCallback(
    async (styleId: string, sceneIndex: number) => {
      const k = imageKey(styleId, sceneIndex);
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
    async (styleId: string, typeCode: string, img: CachedImage) => {
      const k = floorKey(styleId, typeCode);
      await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeFloor = useCallback(
    async (styleId: string, typeCode: string) => {
      const k = floorKey(styleId, typeCode);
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
    async (styleId: string, typeCode: string, img: CachedImage) => {
      const k = interiorKey(styleId, typeCode);
      await setCachedImage(k, img);
      setLibrary((prev) => ({ ...prev, [k]: img }));
    },
    []
  );

  const removeInterior = useCallback(
    async (styleId: string, typeCode: string) => {
      const k = interiorKey(styleId, typeCode);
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
