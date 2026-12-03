import { create } from "zustand";

const initialState = {
  currentStep: 0,
  storeConfiguration: {
    storeName: "",
    description: "",
    currency: "USD",
    primaryColor: "#6366F1",
    accentColor: "#14B8A6",
    logo: "",
  },
  selectedModules: [],
  resolvedModules: [],
  autoAddedModules: [],
  moduleOptions: {},
  fileTree: null,
  envKeys: [],
  resolutionSource: null,
  dependencyErrors: [],
  buildId: null,
  generationStatus: "idle",
  generationResult: null,
  generationError: null,
  loading: false,
  error: null,
};

export const useBuilderStore = create((set) => ({
  ...initialState,
  setStep: (currentStep) => set({ currentStep }),
  setBuildId: (buildId) => set({ buildId }),
  hydrateBuild: (build) => set({
    buildId: build.id || build._id || build.buildId || null,
    storeConfiguration: {
      ...initialState.storeConfiguration,
      ...(build.storeConfiguration || build.configuration || {}),
    },
    selectedModules: (build.selectedModules || build.modules || []).map((module) =>
      typeof module === "string" ? module : module.id || module.key || module.moduleId || module.name,
    ),
    moduleOptions: build.moduleOptions || {},
    resolvedModules: [],
    autoAddedModules: [],
    fileTree: null,
    envKeys: [],
    resolutionSource: null,
    dependencyErrors: [],
    generationStatus: "idle",
    generationResult: null,
    generationError: null,
    currentStep: 0,
    error: null,
  }),
  updateStoreConfiguration: (field, value) =>
    set((state) => ({
      storeConfiguration: { ...state.storeConfiguration, [field]: value },
    })),
  setSelectedModules: (selectedModules) => set({ selectedModules }),
  clearResolution: () => set({
    resolvedModules: [],
    autoAddedModules: [],
    fileTree: null,
    envKeys: [],
    resolutionSource: null,
    dependencyErrors: [],
  }),
  setModuleOptions: (moduleId, options) =>
    set((state) => ({
      moduleOptions: { ...state.moduleOptions, [moduleId]: options },
    })),
  setResolution: ({ modules, autoAddedModules, fileTree, envKeys, buildId, source, errors }) =>
    set({
      resolvedModules: modules || [],
      autoAddedModules: autoAddedModules || [],
      fileTree: fileTree || null,
      envKeys: envKeys || [],
      resolutionSource: source || null,
      dependencyErrors: errors || [],
      buildId: buildId || null,
      error: null,
    }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setGenerationStatus: (generationStatus) => set({ generationStatus }),
  setGenerationResult: (generationResult) =>
    set({ generationResult, generationStatus: "succeeded", generationError: null }),
  setGenerationError: (generationError) =>
    set({ generationError, generationStatus: "error" }),
  resetBuilder: () => set(initialState),
}));
