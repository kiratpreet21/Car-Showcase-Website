import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CONFIG_DB, getBasePriceForCar, resolveDefaultColor } from '../data/cars';
import { useAuth } from './AuthContext';

const ConfiguratorContext = createContext(null);

const SAVED_CONFIG_KEY = 'savedConfig';

export function ConfiguratorProvider({ car, children }) {
  const [searchParams] = useSearchParams();
  const { saveUserConfiguration } = useAuth();

  const basePrice = useMemo(
    () => car?.basePrice || getBasePriceForCar(car?.name),
    [car?.basePrice, car?.name]
  );
  const defaultColor = useMemo(() => resolveDefaultColor(car), [car]);

  const allColors = useMemo(
    () => Object.values(CONFIG_DB.exterior.categories).flat(),
    []
  );

  const safeColorId = useCallback(
    (id) => (allColors.some((c) => c.id === id) ? id : defaultColor),
    [allColors, defaultColor]
  );

  const buildInitialState = useCallback(() => {
    const hasUrlConfig =
      searchParams.has('color') ||
      searchParams.has('wheelDesign') ||
      searchParams.has('wheelFinish') ||
      searchParams.has('interiorColor') ||
      searchParams.has('interiorMaterial');

    let saved = null;
    if (!hasUrlConfig) {
      try {
        const raw = localStorage.getItem(SAVED_CONFIG_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed &&
            (!parsed.carId || parsed.carId === car?.id) &&
            (!parsed.carName || parsed.carName === car?.name)
          ) {
            saved = parsed;
          }
        }
      } catch {
        // ignore invalid savedConfig
      }
    }

    const validWheelDesign = (id) =>
      CONFIG_DB.wheelDesigns.some((w) => w.id === id) ? id : 'sport_alloy';
    const validWheelFinish = (id) =>
      CONFIG_DB.wheelFinishes.some((f) => f.id === id) ? id : 'fin_silver';
    const validIntColor = (id) =>
      CONFIG_DB.interiorColors.some((c) => c.id === id) ? id : 'int_black';
    const validIntMat = (id) =>
      CONFIG_DB.interiorMaterials.some((m) => m.id === id)
        ? id
        : 'mat_standard_leather';
    const validStitch = (id) =>
      CONFIG_DB.stitchingColors.some((s) => s.id === id) ? id : 'st_matching';
    const validTrim = (id) =>
      CONFIG_DB.interiorTrims.some((t) => t.id === id)
        ? id
        : 'trim_anthracite';

    const rawOptions = searchParams.get('options')
      ? searchParams.get('options').split(',').filter(Boolean)
      : saved?.options || [];
    const rawAccessories = searchParams.get('accessories')
      ? searchParams.get('accessories').split(',').filter(Boolean)
      : saved?.accessories || [];

    return {
      color: safeColorId(searchParams.get('color') || saved?.color || defaultColor),
      wheelDesign: validWheelDesign(
        searchParams.get('wheelDesign') || saved?.wheelDesign
      ),
      wheelFinish: validWheelFinish(
        searchParams.get('wheelFinish') || saved?.wheelFinish
      ),
      interiorColor: validIntColor(
        searchParams.get('interiorColor') || saved?.interiorColor
      ),
      interiorMaterial: validIntMat(
        searchParams.get('interiorMaterial') || saved?.interiorMaterial
      ),
      interiorZones: searchParams.get('interiorZones')
        ? searchParams
            .get('interiorZones')
            .split(',')
            .filter((z) => CONFIG_DB.interiorZones.some((iz) => iz.id === z))
        : saved?.interiorZones || [
            'seats',
            'dashboard',
            'steering',
            'doors',
            'console',
          ],
      stitchingColor: validStitch(
        searchParams.get('stitching') || saved?.stitchingColor
      ),
      interiorTrim: validTrim(searchParams.get('trim') || saved?.interiorTrim),
      options: rawOptions.filter((id) =>
        CONFIG_DB.options.some((o) => o.id === id)
      ),
      accessories: rawAccessories.filter((id) =>
        CONFIG_DB.accessories.some((a) => a.id === id)
      ),
    };
  }, [car?.id, car?.name, defaultColor, safeColorId, searchParams]);

  const [configState, setConfigState] = useState(buildInitialState);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const selectedColor = useMemo(
    () => allColors.find((c) => c.id === configState.color) || allColors[0],
    [allColors, configState.color]
  );

  const selectedWheelDesign = useMemo(
    () =>
      CONFIG_DB.wheelDesigns.find((w) => w.id === configState.wheelDesign) ||
      CONFIG_DB.wheelDesigns[0],
    [configState.wheelDesign]
  );

  const selectedWheelFinish = useMemo(
    () =>
      CONFIG_DB.wheelFinishes.find((f) => f.id === configState.wheelFinish) ||
      CONFIG_DB.wheelFinishes[0],
    [configState.wheelFinish]
  );

  const selectedInteriorColor = useMemo(
    () =>
      CONFIG_DB.interiorColors.find((c) => c.id === configState.interiorColor) ||
      CONFIG_DB.interiorColors[0],
    [configState.interiorColor]
  );

  const selectedInteriorMaterial = useMemo(
    () =>
      CONFIG_DB.interiorMaterials.find(
        (m) => m.id === configState.interiorMaterial
      ) || CONFIG_DB.interiorMaterials[0],
    [configState.interiorMaterial]
  );

  const selectedStitching = useMemo(
    () =>
      CONFIG_DB.stitchingColors.find(
        (s) => s.id === configState.stitchingColor
      ) || CONFIG_DB.stitchingColors[0],
    [configState.stitchingColor]
  );

  const selectedTrim = useMemo(
    () =>
      CONFIG_DB.interiorTrims.find((t) => t.id === configState.interiorTrim) ||
      CONFIG_DB.interiorTrims[0],
    [configState.interiorTrim]
  );

  const pricing = useMemo(() => {
    const extPrice = selectedColor?.price || 0;
    const wheelPrice =
      (selectedWheelDesign?.price || 0) + (selectedWheelFinish?.price || 0);
    const intPrice =
      (selectedInteriorColor?.price || 0) +
      (selectedInteriorMaterial?.price || 0) +
      (selectedStitching?.price || 0) +
      (selectedTrim?.price || 0);
    const optPrice = configState.options.reduce((sum, id) => {
      const found = CONFIG_DB.options.find((o) => o.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
    const accPrice = configState.accessories.reduce((sum, id) => {
      const found = CONFIG_DB.accessories.find((a) => a.id === id);
      return sum + (found ? found.price : 0);
    }, 0);

    return {
      basePrice,
      extPrice,
      wheelPrice,
      intPrice,
      optPrice,
      accPrice,
      totalPrice:
        basePrice + extPrice + wheelPrice + intPrice + optPrice + accPrice,
    };
  }, [
    basePrice,
    selectedColor,
    selectedWheelDesign,
    selectedWheelFinish,
    selectedInteriorColor,
    selectedInteriorMaterial,
    selectedStitching,
    selectedTrim,
    configState.options,
    configState.accessories,
  ]);

  const buildQueryString = useCallback(
    (state) => {
      const params = new URLSearchParams();
      if (car?.id) params.set('car', car.id);
      params.set('color', state.color);
      params.set('wheelDesign', state.wheelDesign);
      params.set('wheelFinish', state.wheelFinish);
      params.set('interiorColor', state.interiorColor);
      params.set('interiorMaterial', state.interiorMaterial);
      params.set('stitching', state.stitchingColor);
      params.set('trim', state.interiorTrim);
      if (state.interiorZones.length > 0 && state.interiorZones.length < 5) {
        params.set('interiorZones', state.interiorZones.join(','));
      }
      if (state.options.length > 0) {
        params.set('options', state.options.join(','));
      }
      if (state.accessories.length > 0) {
        params.set('accessories', state.accessories.join(','));
      }
      return params.toString();
    },
    [car?.id]
  );

  useEffect(() => {
    const qs = buildQueryString(configState);
    const newUrl = `${window.location.pathname}?${qs}${window.location.hash}`;
    window.history.replaceState({}, '', newUrl);
  }, [configState, buildQueryString]);

  const showToast = useCallback((msg) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(''), 2800);
  }, []);

  const updateField = useCallback((field, value) => {
    setConfigState((prev) => ({ ...prev, [field]: value }));
    setHasUnsavedChanges(true);
    setJustSaved(false);
  }, []);

  const toggleArrayField = useCallback((field, id) => {
    setConfigState((prev) => {
      const exists = prev[field].includes(id);
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== id)
          : [...prev[field], id],
      };
    });
    setHasUnsavedChanges(true);
    setJustSaved(false);
  }, []);

  const saveConfig = useCallback(() => {
    try {
      const payload = {
        ...configState,
        carId: car?.id,
        carName: car?.name,
        carImg: car?.img,
        totalPrice: pricing.totalPrice,
        exteriorName: selectedColor.name,
        wheelName: `${selectedWheelDesign.size} ${selectedWheelDesign.name} (${selectedWheelFinish.name})`,
        interiorName: `${selectedInteriorColor.name} · ${selectedInteriorMaterial.name}`,
        queryString: buildQueryString(configState),
      };
      localStorage.setItem(SAVED_CONFIG_KEY, JSON.stringify(payload));
      saveUserConfiguration(payload);
      setHasUnsavedChanges(false);
      setJustSaved(true);
      showToast('Saved');
    } catch {
      showToast('Could not save configuration to browser storage.');
    }
  }, [
    buildQueryString,
    car?.id,
    car?.img,
    car?.name,
    configState,
    pricing.totalPrice,
    saveUserConfiguration,
    selectedColor.name,
    selectedInteriorColor.name,
    selectedInteriorMaterial.name,
    selectedWheelDesign.name,
    selectedWheelDesign.size,
    selectedWheelFinish.name,
    showToast,
  ]);

  const resetConfig = useCallback(() => {
    if (
      hasUnsavedChanges &&
      !window.confirm('Reset all unsaved configuration changes to factory defaults?')
    ) {
      return;
    }
    const defaults = {
      color: defaultColor,
      wheelDesign: 'sport_alloy',
      wheelFinish: 'fin_silver',
      interiorColor: 'int_black',
      interiorMaterial: 'mat_standard_leather',
      interiorZones: ['seats', 'dashboard', 'steering', 'doors', 'console'],
      stitchingColor: 'st_matching',
      interiorTrim: 'trim_anthracite',
      options: [],
      accessories: [],
    };
    setConfigState(defaults);
    setHasUnsavedChanges(false);
    setJustSaved(false);
    localStorage.removeItem(SAVED_CONFIG_KEY);
    showToast('Configuration reset to standard.');
  }, [defaultColor, hasUnsavedChanges, showToast]);

  const shareConfig = useCallback(() => {
    const qs = buildQueryString(configState);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${qs}#configurator`;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast('Shareable configuration URL copied to clipboard.'))
        .catch(() => showToast('Share link updated in address bar.'));
    } else {
      showToast('Share link updated in address bar.');
    }
  }, [buildQueryString, configState, showToast]);

  const value = {
    configState,
    hasUnsavedChanges,
    justSaved,
    feedbackMsg,
    selectedColor,
    selectedWheelDesign,
    selectedWheelFinish,
    selectedInteriorColor,
    selectedInteriorMaterial,
    selectedStitching,
    selectedTrim,
    pricing,
    buildQueryString,
    updateField,
    toggleArrayField,
    saveConfig,
    resetConfig,
    shareConfig,
  };

  return (
    <ConfiguratorContext.Provider value={value}>
      {children}
    </ConfiguratorContext.Provider>
  );
}

export function useConfigurator() {
  const ctx = useContext(ConfiguratorContext);
  if (!ctx) {
    throw new Error('useConfigurator must be used within ConfiguratorProvider');
  }
  return ctx;
}
