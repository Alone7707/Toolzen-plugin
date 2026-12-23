if (typeof document !== 'undefined') {
  const pluginStyleId = "toolzen-plugin-style-ai_translate"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n.at-settings[data-v-7ec2aee9] {\n  position: absolute;\n  inset: 0;\n  z-index: 10;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 16px;\n  background: rgba(20, 19, 17, 0.42);\n  backdrop-filter: blur(2px);\n}\n.at-settings__panel[data-v-7ec2aee9] {\n  display: flex;\n  flex-direction: column;\n  width: min(560px, 100%);\n  max-height: 100%;\n  overflow: hidden;\n  color: var(--at-fg);\n  background: var(--at-panel);\n  border: 1px solid var(--at-border);\n  border-radius: 12px;\n  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);\n}\n.at-settings__head[data-v-7ec2aee9] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 14px 16px;\n  border-bottom: 1px solid var(--at-border);\n}\n.at-settings__head h2[data-v-7ec2aee9] {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  letter-spacing: 0.02em;\n}\n.at-settings__close[data-v-7ec2aee9] {\n  width: 26px;\n  height: 26px;\n  color: var(--at-muted);\n  font-size: 13px;\n  background: transparent;\n  border: 1px solid transparent;\n  border-radius: 6px;\n  cursor: pointer;\n}\n.at-settings__close[data-v-7ec2aee9]:hover {\n  color: var(--at-fg);\n  border-color: var(--at-border);\n}\n.at-settings__body[data-v-7ec2aee9] {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n  min-height: 0;\n  padding: 16px;\n  overflow-y: auto;\n}\n.at-field[data-v-7ec2aee9] {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.at-field--row[data-v-7ec2aee9] {\n  flex-direction: row;\n  gap: 12px;\n}\n.at-field__half[data-v-7ec2aee9] {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 0;\n}\n.at-field__label[data-v-7ec2aee9] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  color: var(--at-muted);\n  font-size: 11px;\n  font-weight: 600;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n}\n.at-field__label em[data-v-7ec2aee9] {\n  color: var(--at-accent);\n  font-style: normal;\n  font-family: Consolas, \"Cascadia Mono\", monospace;\n  font-size: 11px;\n  letter-spacing: 0;\n}\n.at-field small[data-v-7ec2aee9] {\n  color: var(--at-muted);\n  font-size: 11px;\n  line-height: 1.5;\n}\n.at-field input[type=\"text\"][data-v-7ec2aee9],\n.at-field input[type=\"password\"][data-v-7ec2aee9],\n.at-field input[data-v-7ec2aee9]:not([type]),\n.at-field textarea[data-v-7ec2aee9] {\n  box-sizing: border-box;\n  width: 100%;\n  padding: 8px 10px;\n  color: var(--at-fg);\n  font-family: inherit;\n  font-size: 12px;\n  background: var(--at-input);\n  border: 1px solid var(--at-border);\n  border-radius: 7px;\n  outline: none;\n}\n.at-field input[data-v-7ec2aee9]:focus,\n.at-field textarea[data-v-7ec2aee9]:focus {\n  border-color: var(--at-accent);\n}\n.at-field textarea[data-v-7ec2aee9] {\n  resize: vertical;\n  line-height: 1.6;\n}\n.at-field__key[data-v-7ec2aee9] {\n  display: flex;\n  gap: 8px;\n}\n.at-field__key input[data-v-7ec2aee9] {\n  flex: 1;\n  min-width: 0;\n  font-family: Consolas, \"Cascadia Mono\", monospace;\n}\n.at-field__key button[data-v-7ec2aee9] {\n  flex: none;\n  padding: 0 12px;\n  color: var(--at-muted);\n  font-size: 12px;\n  background: var(--at-input);\n  border: 1px solid var(--at-border);\n  border-radius: 7px;\n  cursor: pointer;\n}\n.at-field__key button[data-v-7ec2aee9]:hover {\n  color: var(--at-fg);\n}\n.at-switch[data-v-7ec2aee9] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 10px 6px 6px;\n  color: var(--at-muted);\n  font-size: 12px;\n  background: var(--at-input);\n  border: 1px solid var(--at-border);\n  border-radius: 7px;\n  cursor: pointer;\n}\n.at-switch__dot[data-v-7ec2aee9] {\n  width: 26px;\n  height: 16px;\n  background: var(--at-border);\n  border-radius: 999px;\n  transition: background 0.16s ease;\n  position: relative;\n}\n.at-switch__dot[data-v-7ec2aee9]::after {\n  content: \"\";\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 12px;\n  height: 12px;\n  background: var(--at-panel);\n  border-radius: 50%;\n  transition: transform 0.16s ease;\n}\n.at-switch.is-on[data-v-7ec2aee9] {\n  color: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at-switch.is-on .at-switch__dot[data-v-7ec2aee9] {\n  background: var(--at-accent);\n}\n.at-switch.is-on .at-switch__dot[data-v-7ec2aee9]::after {\n  transform: translateX(10px);\n}\n.at-settings__foot[data-v-7ec2aee9] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 16px;\n  border-top: 1px solid var(--at-border);\n}\n.at-settings__actions[data-v-7ec2aee9] {\n  display: flex;\n  gap: 8px;\n}\n.at-settings__foot button[data-v-7ec2aee9] {\n  padding: 7px 14px;\n  color: var(--at-fg);\n  font-size: 12px;\n  background: var(--at-input);\n  border: 1px solid var(--at-border);\n  border-radius: 7px;\n  cursor: pointer;\n}\n.at-settings__foot button[data-v-7ec2aee9]:hover {\n  border-color: var(--at-accent);\n}\n.at-settings__foot button.is-primary[data-v-7ec2aee9] {\n  color: #fff;\n  background: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at-settings__foot button.is-primary[data-v-7ec2aee9]:hover {\n  filter: brightness(1.08);\n}\n\n.at[data-v-d89d8c8f] {\n  --at-bg: #f3f2ef;\n  --at-panel: #ffffff;\n  --at-input: #faf9f7;\n  --at-border: #e1dedb;\n  --at-fg: #1b1a17;\n  --at-muted: #746f66;\n  --at-accent: #0e7c69;\n  --at-accent-soft: rgba(14, 124, 105, 0.12);\n  --at-danger: #b42318;\n\n  box-sizing: border-box;\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr) auto;\n  gap: 10px;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  padding: 12px 14px 12px;\n  /* 设置面板用 absolute 覆盖本组件，这里必须建立定位上下文，否则会铺满整个宿主窗口。 */\n  position: relative;\n  color: var(--at-fg);\n  background: var(--at-bg);\n  font-family: \"Segoe UI Variable Text\", \"Segoe UI\", \"Microsoft YaHei UI\", \"PingFang SC\", system-ui, sans-serif;\n  font-size: 13px;\n  outline: none;\n}\n.at--dark[data-v-d89d8c8f] {\n  --at-bg: #191817;\n  --at-panel: #232220;\n  --at-input: #1e1d1b;\n  --at-border: #3a3731;\n  --at-fg: #eae7e0;\n  --at-muted: #9a958b;\n  --at-accent: #3ec9a9;\n  --at-accent-soft: rgba(62, 201, 169, 0.14);\n  --at-danger: #f97066;\n}\n.at__bar[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n.at__langs[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  min-width: 0;\n}\n.at__select[data-v-d89d8c8f] {\n  max-width: 132px;\n  padding: 5px 8px;\n  color: var(--at-fg);\n  font-family: inherit;\n  font-size: 12px;\n  background: var(--at-panel);\n  border: 1px solid var(--at-border);\n  border-radius: 6px;\n  outline: none;\n  cursor: pointer;\n}\n.at__select[data-v-d89d8c8f]:focus {\n  border-color: var(--at-accent);\n}\n.at__swap[data-v-d89d8c8f] {\n  flex: none;\n  width: 24px;\n  height: 24px;\n  color: var(--at-muted);\n  font-size: 13px;\n  line-height: 1;\n  background: transparent;\n  border: 1px solid var(--at-border);\n  border-radius: 6px;\n  cursor: pointer;\n}\n.at__swap[data-v-d89d8c8f]:hover {\n  color: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at__meta[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n.at__model[data-v-d89d8c8f] {\n  overflow: hidden;\n  max-width: 160px;\n  color: var(--at-muted);\n  font-family: Consolas, \"Cascadia Mono\", monospace;\n  font-size: 11px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.at__icon[data-v-d89d8c8f] {\n  flex: none;\n  width: 26px;\n  height: 26px;\n  color: var(--at-muted);\n  font-size: 13px;\n  background: transparent;\n  border: 1px solid var(--at-border);\n  border-radius: 6px;\n  cursor: pointer;\n}\n.at__icon[data-v-d89d8c8f]:hover {\n  color: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at__panes[data-v-d89d8c8f] {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px;\n  min-height: 0;\n}\n.at__pane[data-v-d89d8c8f] {\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr);\n  min-height: 0;\n  overflow: hidden;\n  background: var(--at-panel);\n  border: 1px solid var(--at-border);\n  border-radius: 10px;\n}\n.at__pane-head[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 7px 10px;\n  color: var(--at-muted);\n  font-family: Consolas, \"Cascadia Mono\", monospace;\n  font-size: 10px;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  border-bottom: 1px solid var(--at-border);\n}\n.at__tools[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.at__tools em[data-v-d89d8c8f] {\n  color: var(--at-muted);\n  font-style: normal;\n  letter-spacing: 0;\n}\n.at__tools button[data-v-d89d8c8f] {\n  padding: 2px 7px;\n  color: var(--at-muted);\n  font-family: inherit;\n  font-size: 11px;\n  letter-spacing: 0;\n  background: transparent;\n  border: 1px solid var(--at-border);\n  border-radius: 5px;\n  cursor: pointer;\n}\n.at__tools button[data-v-d89d8c8f]:hover {\n  color: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at__input[data-v-d89d8c8f],\n.at__output[data-v-d89d8c8f] {\n  box-sizing: border-box;\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  padding: 10px 12px;\n  color: var(--at-fg);\n  font-family: inherit;\n  font-size: 13px;\n  line-height: 1.75;\n  background: transparent;\n  border: 0;\n  outline: none;\n}\n.at__input[data-v-d89d8c8f] {\n  resize: none;\n}\n.at__output[data-v-d89d8c8f] {\n  overflow-y: auto;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  user-select: text;\n}\n.at__placeholder[data-v-d89d8c8f] {\n  color: var(--at-muted);\n  font-size: 12px;\n}\n.at__caret[data-v-d89d8c8f] {\n  display: inline-block;\n  width: 2px;\n  height: 14px;\n  margin-left: 2px;\n  vertical-align: -2px;\n  background: var(--at-accent);\n  animation: at-blink-d89d8c8f 1s steps(2, start) infinite;\n}\n@keyframes at-blink-d89d8c8f {\nto { visibility: hidden;\n}\n}\n.at__foot[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  min-height: 26px;\n}\n.at__status[data-v-d89d8c8f] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  color: var(--at-muted);\n  font-size: 11px;\n}\n.at__dot[data-v-d89d8c8f] {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  background: var(--at-border);\n  border-radius: 50%;\n}\n.at__dot.is-loading[data-v-d89d8c8f],\n.at__dot.is-streaming[data-v-d89d8c8f] {\n  background: var(--at-accent);\n  animation: at-pulse-d89d8c8f 1.1s ease-in-out infinite;\n}\n.at__dot.is-done[data-v-d89d8c8f] { background: var(--at-accent);\n}\n.at__dot.is-error[data-v-d89d8c8f] { background: var(--at-danger);\n}\n@keyframes at-pulse-d89d8c8f {\n50% { opacity: 0.25;\n}\n}\n.at__note[data-v-d89d8c8f] {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.at__note.is-error[data-v-d89d8c8f] {\n  color: var(--at-danger);\n}\n.at__actions[data-v-d89d8c8f] {\n  display: flex;\n  flex: none;\n  gap: 8px;\n}\n.at__actions button[data-v-d89d8c8f] {\n  padding: 6px 14px;\n  color: var(--at-fg);\n  font-family: inherit;\n  font-size: 12px;\n  background: var(--at-panel);\n  border: 1px solid var(--at-border);\n  border-radius: 7px;\n  cursor: pointer;\n}\n.at__actions button[data-v-d89d8c8f]:hover:not(:disabled) {\n  border-color: var(--at-accent);\n}\n.at__actions button.is-primary[data-v-d89d8c8f] {\n  color: #fff;\n  background: var(--at-accent);\n  border-color: var(--at-accent);\n}\n.at__actions button.is-primary[data-v-d89d8c8f]:hover:not(:disabled) {\n  filter: brightness(1.08);\n}\n.at__actions button[data-v-d89d8c8f]:disabled {\n  color: var(--at-muted);\n  cursor: default;\n  opacity: 0.55;\n}\n@media (max-width: 620px) {\n.at__panes[data-v-d89d8c8f] {\n    grid-template-columns: 1fr;\n    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);\n}\n.at__model[data-v-d89d8c8f] {\n    display: none;\n}\n}\n"
}

const VueRuntime = window.Vue;
if (!VueRuntime) throw new Error("未找到 window.Vue，请通过 ToolZen 客户端加载插件");
VueRuntime.BaseTransition;
VueRuntime.BaseTransitionPropsValidators;
VueRuntime.Comment;
VueRuntime.DeprecationTypes;
VueRuntime.EffectScope;
VueRuntime.ErrorCodes;
VueRuntime.ErrorTypeStrings;
const Fragment = VueRuntime.Fragment;
VueRuntime.KeepAlive;
VueRuntime.ReactiveEffect;
VueRuntime.Static;
VueRuntime.Suspense;
VueRuntime.Teleport;
VueRuntime.Text;
VueRuntime.TrackOpTypes;
VueRuntime.Transition;
VueRuntime.TransitionGroup;
VueRuntime.TriggerOpTypes;
VueRuntime.VueElement;
VueRuntime.__esModule;
VueRuntime.assertNumber;
VueRuntime.callWithAsyncErrorHandling;
VueRuntime.callWithErrorHandling;
VueRuntime.camelize;
VueRuntime.capitalize;
VueRuntime.cloneVNode;
VueRuntime.compatUtils;
VueRuntime.compile;
const computed = VueRuntime.computed;
VueRuntime.createApp;
const createBlock = VueRuntime.createBlock;
const createCommentVNode = VueRuntime.createCommentVNode;
const createElementBlock = VueRuntime.createElementBlock;
const createElementVNode = VueRuntime.createElementVNode;
VueRuntime.createHydrationRenderer;
VueRuntime.createPropsRestProxy;
VueRuntime.createRenderer;
VueRuntime.createSSRApp;
VueRuntime.createSlots;
VueRuntime.createStaticVNode;
const createTextVNode = VueRuntime.createTextVNode;
VueRuntime.createVNode;
VueRuntime.customRef;
VueRuntime.defineAsyncComponent;
VueRuntime.defineComponent;
VueRuntime.defineCustomElement;
VueRuntime.defineEmits;
VueRuntime.defineExpose;
VueRuntime.defineModel;
VueRuntime.defineOptions;
VueRuntime.defineProps;
VueRuntime.defineSSRCustomElement;
VueRuntime.defineSlots;
VueRuntime.devtools;
VueRuntime.effect;
VueRuntime.effectScope;
VueRuntime.getCurrentInstance;
VueRuntime.getCurrentScope;
VueRuntime.getCurrentWatcher;
VueRuntime.getTransitionRawChildren;
VueRuntime.guardReactiveProps;
VueRuntime.h;
VueRuntime.handleError;
VueRuntime.hasInjectionContext;
VueRuntime.hydrate;
VueRuntime.hydrateOnIdle;
VueRuntime.hydrateOnInteraction;
VueRuntime.hydrateOnMediaQuery;
VueRuntime.hydrateOnVisible;
VueRuntime.initCustomFormatter;
VueRuntime.initDirectivesForSSR;
VueRuntime.inject;
VueRuntime.isMemoSame;
VueRuntime.isProxy;
VueRuntime.isReactive;
VueRuntime.isReadonly;
VueRuntime.isRef;
VueRuntime.isRuntimeOnly;
VueRuntime.isShallow;
VueRuntime.isVNode;
VueRuntime.markRaw;
VueRuntime.mergeDefaults;
VueRuntime.mergeModels;
VueRuntime.mergeProps;
VueRuntime.nextTick;
VueRuntime.nodeOps;
const normalizeClass = VueRuntime.normalizeClass;
VueRuntime.normalizeProps;
VueRuntime.normalizeStyle;
VueRuntime.onActivated;
VueRuntime.onBeforeMount;
const onBeforeUnmount = VueRuntime.onBeforeUnmount;
VueRuntime.onBeforeUpdate;
VueRuntime.onDeactivated;
VueRuntime.onErrorCaptured;
const onMounted = VueRuntime.onMounted;
VueRuntime.onRenderTracked;
VueRuntime.onRenderTriggered;
VueRuntime.onScopeDispose;
VueRuntime.onServerPrefetch;
VueRuntime.onUnmounted;
VueRuntime.onUpdated;
VueRuntime.onWatcherCleanup;
const openBlock = VueRuntime.openBlock;
VueRuntime.patchProp;
VueRuntime.popScopeId;
VueRuntime.provide;
VueRuntime.proxyRefs;
VueRuntime.pushScopeId;
VueRuntime.queuePostFlushCb;
const reactive = VueRuntime.reactive;
VueRuntime.readonly;
const ref = VueRuntime.ref;
VueRuntime.registerRuntimeCompiler;
VueRuntime.render;
const renderList = VueRuntime.renderList;
VueRuntime.renderSlot;
VueRuntime.resolveComponent;
VueRuntime.resolveDirective;
VueRuntime.resolveDynamicComponent;
VueRuntime.resolveFilter;
VueRuntime.resolveTransitionHooks;
VueRuntime.setBlockTracking;
VueRuntime.setDevtoolsHook;
VueRuntime.setTransitionHooks;
VueRuntime.shallowReactive;
VueRuntime.shallowReadonly;
VueRuntime.shallowRef;
VueRuntime.ssrContextKey;
VueRuntime.ssrUtils;
VueRuntime.stop;
const toDisplayString = VueRuntime.toDisplayString;
VueRuntime.toHandlerKey;
VueRuntime.toHandlers;
VueRuntime.toRaw;
VueRuntime.toRef;
VueRuntime.toRefs;
VueRuntime.toValue;
VueRuntime.transformVNodeArgs;
VueRuntime.triggerRef;
const unref = VueRuntime.unref;
VueRuntime.useAttrs;
VueRuntime.useCssModule;
VueRuntime.useCssVars;
VueRuntime.useHost;
VueRuntime.useId;
VueRuntime.useModel;
VueRuntime.useSSRContext;
VueRuntime.useShadowRoot;
VueRuntime.useSlots;
VueRuntime.useTemplateRef;
VueRuntime.useTransitionState;
VueRuntime.vModelCheckbox;
const vModelDynamic = VueRuntime.vModelDynamic;
VueRuntime.vModelRadio;
const vModelSelect = VueRuntime.vModelSelect;
const vModelText = VueRuntime.vModelText;
VueRuntime.vShow;
VueRuntime.version;
VueRuntime.warn;
const watch = VueRuntime.watch;
VueRuntime.watchEffect;
VueRuntime.watchPostEffect;
VueRuntime.watchSyncEffect;
VueRuntime.withAsyncContext;
VueRuntime.withCtx;
VueRuntime.withDefaults;
const withDirectives = VueRuntime.withDirectives;
VueRuntime.withKeys;
VueRuntime.withMemo;
const withModifiers = VueRuntime.withModifiers;
VueRuntime.withScopeId;
const LANGUAGES = [
  { code: "zh", label: "简体中文", prompt: "简体中文（zh-CN）" },
  { code: "zh-tw", label: "繁體中文", prompt: "繁体中文（zh-TW）" },
  { code: "en", label: "English", prompt: "英语（English）" },
  { code: "ja", label: "日本語", prompt: "日语（日本語）" },
  { code: "ko", label: "한국어", prompt: "韩语（한국어）" },
  { code: "fr", label: "Français", prompt: "法语（Français）" },
  { code: "de", label: "Deutsch", prompt: "德语（Deutsch）" },
  { code: "es", label: "Español", prompt: "西班牙语（Español）" },
  { code: "ru", label: "Русский", prompt: "俄语（Русский）" },
  { code: "pt", label: "Português", prompt: "葡萄牙语（Português）" }
];
const SOURCE_LANGUAGES = [
  { code: "auto", label: "自动检测", prompt: "" },
  ...LANGUAGES
];
const LANGUAGE_CODES = new Set(LANGUAGES.map((item) => item.code));
const SOURCE_LANGUAGE_CODES = new Set(SOURCE_LANGUAGES.map((item) => item.code));
function resolveLanguage(code, fallbackCode = "zh") {
  return LANGUAGES.find((item) => item.code === code) ?? LANGUAGES.find((item) => item.code === fallbackCode) ?? LANGUAGES[0];
}
function resolveSourceLanguage(code) {
  return SOURCE_LANGUAGES.find((item) => item.code === code) ?? SOURCE_LANGUAGES[0];
}
function isValidLanguage(code) {
  return LANGUAGE_CODES.has(code);
}
function isValidSourceLanguage(code) {
  return SOURCE_LANGUAGE_CODES.has(code);
}
const DEFAULT_BASE_URL = "https://open.bigmodel.cn/api/paas/v4/chat/completions";
const DEFAULT_MODEL = "glm-4.7-flash";
const SETTINGS_KEY = "translate-settings";
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 1e3;
const MAX_OUTPUT_TOKENS = 32768;
const RETRYABLE_NETWORK_CODES = /* @__PURE__ */ new Set(["ETIMEDOUT"]);
function createRequestError(message, { status = 0, code = "", retryable = false } = {}) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  error.retryable = retryable;
  return error;
}
function createAbortError() {
  const error = new Error("已取消本次翻译");
  error.name = "AbortError";
  return error;
}
function isAbortError(error) {
  return (error == null ? void 0 : error.name) === "AbortError" || (error == null ? void 0 : error.code) === "ABORT_ERR";
}
function defaultSystemPrompt({ targetPrompt, sourcePrompt }) {
  const sourceLine = sourcePrompt ? `源语言是${sourcePrompt}，请以此为准确认。` : "源语言由你自行判断。";
  return [
    `你是一个专业翻译引擎，把用户提供的文本翻译成${targetPrompt}。${sourceLine}`,
    "",
    "规则：",
    "1. 只输出译文本身，不要输出解释、说明、标题、引号或任何前后缀。",
    "2. 完整保留原文的段落划分、换行、缩进、列表符号与 Markdown 标记。",
    "3. 代码块、行内代码、变量名、函数名、文件路径、URL、邮箱地址保持原样不翻译。",
    "4. 占位符（如 {name}、%s、%d、{{var}}、<tag>）保持原样不翻译。",
    "5. 数字、单位、专有名词与产品名保持准确，技术术语使用业界通用译法。",
    "6. 如果原文已经是目标语言，原样返回原文。",
    "7. 忠实于原文的语气与含义，不要增删内容。"
  ].join("\n");
}
function buildSystemPrompt({ targetPrompt, sourcePrompt, customPrompt }) {
  const custom = String(customPrompt ?? "").trim();
  if (custom) return custom.replace(/\{target\}/g, targetPrompt);
  return defaultSystemPrompt({ targetPrompt, sourcePrompt });
}
function estimateMaxTokens(text) {
  const length = String(text ?? "").length;
  return Math.min(MAX_OUTPUT_TOKENS, Math.max(512, length * 2 + 512));
}
async function readErrorDetail(response) {
  var _a;
  try {
    const raw = await response.text();
    if (!raw) return "";
    try {
      const parsed = JSON.parse(raw);
      return String(((_a = parsed == null ? void 0 : parsed.error) == null ? void 0 : _a.message) ?? (parsed == null ? void 0 : parsed.message) ?? "").slice(0, 300);
    } catch {
      return raw.slice(0, 300);
    }
  } catch {
    return "";
  }
}
function describeHttpError(status, detail) {
  if (status === 401 || status === 403) {
    return createRequestError(detail ? `API Key 无效或无权访问该模型：${detail}` : "API Key 无效或无权访问该模型", { status });
  }
  if (status === 404) {
    return createRequestError(detail ? `接口地址或模型不存在：${detail}` : "接口地址或模型不存在", { status });
  }
  if (status === 429) {
    return createRequestError(detail ? `触发限流：${detail}` : "触发限流，请稍后重试", { status, retryable: true });
  }
  if (status >= 500) {
    return createRequestError(detail ? `模型服务暂时不可用（HTTP ${status}）：${detail}` : `模型服务暂时不可用（HTTP ${status}）`, { status, retryable: true });
  }
  return createRequestError(detail ? `请求失败（HTTP ${status}）：${detail}` : `请求失败（HTTP ${status}）`, { status });
}
function describeNetworkError(error) {
  const known = {
    ENOTFOUND: "无法解析接口域名，请检查网络或接口地址",
    ETIMEDOUT: "连接接口超时，请检查网络或代理",
    ECONNREFUSED: "接口拒绝连接，请检查接口地址",
    EFBIG: "响应内容超过宿主限制",
    EINVALID_HEADER: "请求头非法，请求未发出",
    NOT_SUPPORTED: "当前环境不支持网络请求，请在 ToolZen 客户端内使用"
  };
  return known[error == null ? void 0 : error.code] ?? ((error == null ? void 0 : error.message) || "网络请求失败");
}
function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal == null ? void 0 : signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(createAbortError());
    }
    signal == null ? void 0 : signal.addEventListener("abort", onAbort, { once: true });
  });
}
function parseJsonBody(data) {
  var _a, _b;
  const choice = (_a = data == null ? void 0 : data.choices) == null ? void 0 : _a[0];
  return {
    text: String(((_b = choice == null ? void 0 : choice.message) == null ? void 0 : _b.content) ?? ""),
    usage: (data == null ? void 0 : data.usage) ?? null,
    finishReason: String((choice == null ? void 0 : choice.finish_reason) ?? "")
  };
}
async function readStreamBody(response, onDelta) {
  var _a, _b;
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let usage = null;
  let finishReason = "";
  try {
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith(":")) continue;
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        let chunk;
        try {
          chunk = JSON.parse(payload);
        } catch {
          continue;
        }
        if (chunk.error) {
          throw createRequestError(String(chunk.error.message ?? "流式响应返回错误"), { code: String(chunk.error.code ?? "") });
        }
        const choice = (_a = chunk.choices) == null ? void 0 : _a[0];
        const piece = (_b = choice == null ? void 0 : choice.delta) == null ? void 0 : _b.content;
        if (piece) {
          text += piece;
          onDelta == null ? void 0 : onDelta(piece, text);
        }
        if (choice == null ? void 0 : choice.finish_reason) finishReason = String(choice.finish_reason);
        if (chunk.usage) usage = chunk.usage;
      }
    }
  } finally {
    try {
      await reader.cancel();
    } catch {
    }
  }
  return { text, usage, finishReason };
}
async function requestOnce(options) {
  const {
    fetchImpl,
    apiKey,
    baseUrl,
    model,
    systemPrompt,
    text,
    temperature,
    stream,
    onDelta,
    signal
  } = options;
  const body = {
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: text }
    ],
    // 翻译是确定性任务，深度思考只会拖慢首字并且可能把推理过程混进正文。
    thinking: { type: "disabled" },
    stream: Boolean(stream),
    temperature,
    max_tokens: estimateMaxTokens(text)
  };
  let response;
  try {
    response = await fetchImpl(baseUrl, {
      method: "POST",
      headers: [
        ["Content-Type", "application/json"],
        ["Authorization", `Bearer ${apiKey}`]
      ],
      body: JSON.stringify(body),
      signal
    });
  } catch (error) {
    if (isAbortError(error)) throw createAbortError();
    throw createRequestError(describeNetworkError(error), {
      code: String((error == null ? void 0 : error.code) ?? ""),
      retryable: RETRYABLE_NETWORK_CODES.has(error == null ? void 0 : error.code)
    });
  }
  if (!response.ok) {
    throw describeHttpError(response.status, await readErrorDetail(response));
  }
  if (!stream || !response.body) {
    let data;
    try {
      data = await response.json();
    } catch {
      throw createRequestError("响应不是合法 JSON，请确认接口地址是否正确");
    }
    return parseJsonBody(data);
  }
  return readStreamBody(response, onDelta);
}
async function translate(options) {
  var _a, _b;
  let lastError = null;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    if ((_a = options.signal) == null ? void 0 : _a.aborted) throw createAbortError();
    try {
      return await requestOnce(options);
    } catch (error) {
      lastError = error;
      const canRetry = (error == null ? void 0 : error.retryable) === true && !isAbortError(error) && attempt < MAX_RETRIES;
      if (!canRetry) throw error;
      (_b = options.onRetry) == null ? void 0 : _b.call(options, { attempt: attempt + 1, total: MAX_RETRIES, error });
      await sleep(RETRY_BASE_DELAY_MS * 2 ** attempt, options.signal);
    }
  }
  throw lastError ?? createRequestError("翻译失败");
}
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _hoisted_1$1 = { class: "at-settings__panel" };
const _hoisted_2$1 = { class: "at-settings__head" };
const _hoisted_3$1 = { class: "at-settings__body" };
const _hoisted_4$1 = { class: "at-field" };
const _hoisted_5$1 = { class: "at-field__key" };
const _hoisted_6$1 = ["type"];
const _hoisted_7$1 = { class: "at-field at-field--row" };
const _hoisted_8$1 = { class: "at-field__half" };
const _hoisted_9$1 = { class: "at-field__half" };
const _hoisted_10$1 = { class: "at-field at-field--row" };
const _hoisted_11$1 = { class: "at-field__half" };
const _hoisted_12$1 = { class: "at-field__label" };
const _hoisted_13$1 = { class: "at-field__half at-field__half--switch" };
const _hoisted_14$1 = ["aria-checked"];
const _hoisted_15$1 = { class: "at-switch__text" };
const _hoisted_16$1 = { class: "at-field" };
const _hoisted_17$1 = { class: "at-settings__foot" };
const _hoisted_18$1 = { class: "at-settings__actions" };
const _sfc_main$1 = {
  __name: "SettingsPanel",
  props: {
    /** 当前生效的设置，作为编辑初值。 */
    settings: { type: Object, required: true }
  },
  emits: ["save", "close"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const draft = reactive({ ...props.settings });
    const showKey = ref(false);
    watch(() => props.settings, (value) => Object.assign(draft, value));
    const temperatureText = computed(() => Number(draft.temperature || 0).toFixed(1));
    function handleSave() {
      emit("save", { ...draft });
    }
    function resetDefaults() {
      Object.assign(draft, {
        baseUrl: DEFAULT_BASE_URL,
        model: DEFAULT_MODEL,
        temperature: 0.3,
        stream: true,
        customPrompt: ""
      });
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: "at-settings",
        onClick: _cache[9] || (_cache[9] = withModifiers(($event) => emit("close"), ["self"]))
      }, [
        createElementVNode("div", _hoisted_1$1, [
          createElementVNode("header", _hoisted_2$1, [
            _cache[10] || (_cache[10] = createElementVNode("h2", null, "翻译设置", -1)),
            createElementVNode("button", {
              class: "at-settings__close",
              type: "button",
              onClick: _cache[0] || (_cache[0] = ($event) => emit("close"))
            }, "✕")
          ]),
          createElementVNode("div", _hoisted_3$1, [
            createElementVNode("div", _hoisted_4$1, [
              _cache[11] || (_cache[11] = createElementVNode("span", { class: "at-field__label" }, "智谱 API Key", -1)),
              createElementVNode("div", _hoisted_5$1, [
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => draft.apiKey = $event),
                  type: showKey.value ? "text" : "password",
                  placeholder: "xxxxxxxxxxxx.xxxxxxxxxxxxxxxx",
                  spellcheck: "false",
                  autocomplete: "off"
                }, null, 8, _hoisted_6$1), [
                  [
                    vModelDynamic,
                    draft.apiKey,
                    void 0,
                    { trim: true }
                  ]
                ]),
                createElementVNode("button", {
                  type: "button",
                  onClick: _cache[2] || (_cache[2] = ($event) => showKey.value = !showKey.value)
                }, toDisplayString(showKey.value ? "隐藏" : "显示"), 1)
              ]),
              _cache[12] || (_cache[12] = createElementVNode("small", null, "只保存在本机插件存储里，不会上传到任何第三方。可在 open.bigmodel.cn 的「API Keys」页申请。", -1))
            ]),
            createElementVNode("div", _hoisted_7$1, [
              createElementVNode("label", _hoisted_8$1, [
                _cache[13] || (_cache[13] = createElementVNode("span", { class: "at-field__label" }, "模型", -1)),
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => draft.model = $event),
                  spellcheck: "false",
                  placeholder: "glm-4.7-flash"
                }, null, 512), [
                  [
                    vModelText,
                    draft.model,
                    void 0,
                    { trim: true }
                  ]
                ])
              ]),
              createElementVNode("label", _hoisted_9$1, [
                _cache[14] || (_cache[14] = createElementVNode("span", { class: "at-field__label" }, "接口地址", -1)),
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => draft.baseUrl = $event),
                  spellcheck: "false",
                  placeholder: "https://open.bigmodel.cn/api/paas/v4/chat/completions"
                }, null, 512), [
                  [
                    vModelText,
                    draft.baseUrl,
                    void 0,
                    { trim: true }
                  ]
                ])
              ])
            ]),
            createElementVNode("div", _hoisted_10$1, [
              createElementVNode("label", _hoisted_11$1, [
                createElementVNode("span", _hoisted_12$1, [
                  _cache[15] || (_cache[15] = createTextVNode("温度 ", -1)),
                  createElementVNode("em", null, toDisplayString(temperatureText.value), 1)
                ]),
                withDirectives(createElementVNode("input", {
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => draft.temperature = $event),
                  type: "range",
                  min: "0",
                  max: "1",
                  step: "0.1"
                }, null, 512), [
                  [
                    vModelText,
                    draft.temperature,
                    void 0,
                    { number: true }
                  ]
                ])
              ]),
              createElementVNode("label", _hoisted_13$1, [
                _cache[17] || (_cache[17] = createElementVNode("span", { class: "at-field__label" }, "流式输出", -1)),
                createElementVNode("button", {
                  class: normalizeClass(["at-switch", { "is-on": draft.stream }]),
                  type: "button",
                  role: "switch",
                  "aria-checked": draft.stream,
                  onClick: _cache[6] || (_cache[6] = ($event) => draft.stream = !draft.stream)
                }, [
                  _cache[16] || (_cache[16] = createElementVNode("span", { class: "at-switch__dot" }, null, -1)),
                  createElementVNode("span", _hoisted_15$1, toDisplayString(draft.stream ? "逐字返回" : "等待完整结果"), 1)
                ], 10, _hoisted_14$1)
              ])
            ]),
            createElementVNode("label", _hoisted_16$1, [
              _cache[18] || (_cache[18] = createElementVNode("span", { class: "at-field__label" }, "自定义系统提示词", -1)),
              withDirectives(createElementVNode("textarea", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => draft.customPrompt = $event),
                rows: "4",
                spellcheck: "false",
                placeholder: "留空则使用内置提示词。可用 {target} 代表目标语言，例如：把下面的内容翻译成{target}，只输出译文。"
              }, null, 512), [
                [vModelText, draft.customPrompt]
              ]),
              _cache[19] || (_cache[19] = createElementVNode("small", null, "温度越高译文越灵活，越低越稳定；翻译场景建议 0.2 ~ 0.4。", -1))
            ])
          ]),
          createElementVNode("footer", _hoisted_17$1, [
            createElementVNode("button", {
              type: "button",
              onClick: resetDefaults
            }, "恢复默认"),
            createElementVNode("div", _hoisted_18$1, [
              createElementVNode("button", {
                type: "button",
                onClick: _cache[8] || (_cache[8] = ($event) => emit("close"))
              }, "取消"),
              createElementVNode("button", {
                class: "is-primary",
                type: "button",
                onClick: handleSave
              }, "保存")
            ])
          ])
        ])
      ]);
    };
  }
};
const SettingsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-7ec2aee9"]]);
const _hoisted_1 = { class: "at__bar" };
const _hoisted_2 = { class: "at__langs" };
const _hoisted_3 = ["value"];
const _hoisted_4 = ["value"];
const _hoisted_5 = { class: "at__meta" };
const _hoisted_6 = { class: "at__model" };
const _hoisted_7 = { class: "at__panes" };
const _hoisted_8 = { class: "at__pane" };
const _hoisted_9 = { class: "at__pane-head" };
const _hoisted_10 = { class: "at__tools" };
const _hoisted_11 = { class: "at__pane" };
const _hoisted_12 = { class: "at__pane-head" };
const _hoisted_13 = { class: "at__tools" };
const _hoisted_14 = {
  key: 0,
  class: "at__caret"
};
const _hoisted_15 = {
  key: 1,
  class: "at__placeholder"
};
const _hoisted_16 = {
  key: 2,
  class: "at__placeholder"
};
const _hoisted_17 = { class: "at__foot" };
const _hoisted_18 = { class: "at__status" };
const _hoisted_19 = {
  key: 0,
  class: "at__note"
};
const _hoisted_20 = {
  key: 1,
  class: "at__note is-error"
};
const _hoisted_21 = { class: "at__actions" };
const _hoisted_22 = ["disabled"];
const _sfc_main = /* @__PURE__ */ Object.assign({ name: "ToolZenAiTranslate" }, {
  __name: "App",
  props: {
    /** Manifest 默认配置与用户覆盖值合并后的结果。 */
    config: { type: Object, default: () => ({}) },
    /** 打开插件时带入的文本。 */
    initialText: { type: String, default: "" },
    /** 本次进入插件的动作。 */
    enterAction: { type: Object, default: null },
    /** 宿主公开的插件 API。 */
    api: { type: Object, default: null }
  },
  setup(__props) {
    const props = __props;
    const sourceText = ref("");
    const targetText = ref("");
    const sourceLang = ref("auto");
    const targetLang = ref("zh");
    const status = ref("idle");
    const errorText = ref("");
    const retryHint = ref("");
    const usage = ref(null);
    const elapsedMs = ref(0);
    const copied = ref(false);
    const showSettings = ref(false);
    const isDark = ref(false);
    const settings = ref(createDefaultSettings());
    const targetRef = ref(null);
    const cleanupCallbacks = [];
    let lastHandledText = "";
    let controller = null;
    let scrollScheduled = false;
    let copyTimer = null;
    const isBusy = computed(() => status.value === "loading" || status.value === "streaming");
    const statusText = computed(() => {
      var _a;
      if (status.value === "loading") return "正在连接模型…";
      if (status.value === "streaming") return "正在翻译…";
      if (status.value === "error") return "翻译失败";
      if (status.value === "done") {
        const parts = ["完成"];
        if (elapsedMs.value) parts.push(`${(elapsedMs.value / 1e3).toFixed(1)}s`);
        const total = (_a = usage.value) == null ? void 0 : _a.total_tokens;
        if (total) parts.push(`${total} tokens`);
        return parts.join(" · ");
      }
      return "待翻译";
    });
    function createDefaultSettings() {
      return {
        apiKey: "",
        baseUrl: DEFAULT_BASE_URL,
        model: DEFAULT_MODEL,
        temperature: 0.3,
        stream: true,
        customPrompt: "",
        targetLang: "zh",
        sourceLang: "auto"
      };
    }
    function readStoredSettings() {
      var _a, _b, _c;
      const merged = createDefaultSettings();
      const config = props.config ?? {};
      if (isValidLanguage(config.targetLang)) merged.targetLang = config.targetLang;
      if (typeof config.model === "string" && config.model) merged.model = config.model;
      if (typeof config.stream === "boolean") merged.stream = config.stream;
      if (typeof config.temperature === "number") merged.temperature = config.temperature;
      const stored = (_c = (_b = (_a = props.api) == null ? void 0 : _a.db) == null ? void 0 : _b.get) == null ? void 0 : _c.call(_b, SETTINGS_KEY);
      if (stored && typeof stored === "object") Object.assign(merged, stored);
      if (!isValidLanguage(merged.targetLang)) merged.targetLang = "zh";
      if (!isValidSourceLanguage(merged.sourceLang)) merged.sourceLang = "auto";
      return merged;
    }
    function persistSettings() {
      var _a, _b, _c;
      try {
        (_c = (_b = (_a = props.api) == null ? void 0 : _a.db) == null ? void 0 : _b.put) == null ? void 0 : _c.call(_b, SETTINGS_KEY, { ...settings.value });
      } catch (error) {
        console.warn("[AI 翻译] 设置保存失败", error);
      }
    }
    function resolveFetch() {
      var _a;
      const network = (_a = props.api) == null ? void 0 : _a.network;
      return typeof (network == null ? void 0 : network.fetch) === "function" ? network.fetch.bind(network) : null;
    }
    function scheduleScrollToBottom() {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(() => {
        scrollScheduled = false;
        const element = targetRef.value;
        if (!element) return;
        if (element.scrollHeight - element.scrollTop - element.clientHeight < 80) {
          element.scrollTop = element.scrollHeight;
        }
      });
    }
    function stopTranslate() {
      if (!controller) return;
      controller.abort();
      controller = null;
    }
    async function runTranslate(input) {
      const text = String(input ?? "").trim();
      if (!text) {
        errorText.value = "没有可翻译的内容";
        status.value = "error";
        return;
      }
      if (!settings.value.apiKey) {
        errorText.value = "尚未配置 API Key";
        status.value = "error";
        showSettings.value = true;
        return;
      }
      const fetchImpl = resolveFetch();
      if (!fetchImpl) {
        errorText.value = "当前宿主未提供网络能力，请确认已声明 network:fetch 权限";
        status.value = "error";
        return;
      }
      stopTranslate();
      const current = new AbortController();
      controller = current;
      const startedAt = Date.now();
      const target = resolveLanguage(targetLang.value);
      const source = resolveSourceLanguage(sourceLang.value);
      targetText.value = "";
      errorText.value = "";
      retryHint.value = "";
      usage.value = null;
      elapsedMs.value = 0;
      status.value = "loading";
      try {
        const result = await translate({
          fetchImpl,
          apiKey: settings.value.apiKey,
          baseUrl: settings.value.baseUrl || DEFAULT_BASE_URL,
          model: settings.value.model || DEFAULT_MODEL,
          systemPrompt: buildSystemPrompt({
            targetPrompt: target.prompt,
            sourcePrompt: source.prompt,
            customPrompt: settings.value.customPrompt
          }),
          text,
          temperature: Number(settings.value.temperature ?? 0.3),
          stream: settings.value.stream !== false,
          onDelta: (_piece, full) => {
            status.value = "streaming";
            targetText.value = full;
            scheduleScrollToBottom();
          },
          onRetry: ({ attempt, total, error }) => {
            retryHint.value = `第 ${attempt}/${total} 次重试：${(error == null ? void 0 : error.message) ?? "请求失败"}`;
            status.value = "loading";
          },
          signal: current.signal
        });
        targetText.value = result.text;
        usage.value = result.usage;
        status.value = targetText.value ? "done" : "error";
        if (!targetText.value) errorText.value = "模型没有返回内容，请重试";
        else if (result.finishReason === "length") errorText.value = "译文可能因长度上限被截断，建议分段翻译";
        scheduleScrollToBottom();
      } catch (error) {
        if (isAbortError(error)) {
          status.value = targetText.value ? "done" : "idle";
          return;
        }
        status.value = "error";
        errorText.value = (error == null ? void 0 : error.message) || "翻译失败";
      } finally {
        elapsedMs.value = Date.now() - startedAt;
        retryHint.value = "";
        if (controller === current) controller = null;
      }
    }
    function retranslate() {
      return runTranslate(sourceText.value);
    }
    async function copyTarget() {
      var _a, _b;
      if (!targetText.value) return;
      try {
        await ((_b = (_a = props.api) == null ? void 0 : _a.copyText) == null ? void 0 : _b.call(_a, targetText.value));
        copied.value = true;
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          copied.value = false;
        }, 1400);
      } catch (error) {
        errorText.value = `复制失败：${(error == null ? void 0 : error.message) ?? "未知错误"}`;
      }
    }
    async function pasteFromClipboard() {
      var _a, _b;
      try {
        const text = await ((_b = (_a = props.api) == null ? void 0 : _a.readClipboardText) == null ? void 0 : _b.call(_a));
        if (!text) {
          errorText.value = "剪贴板里没有文本";
          return;
        }
        sourceText.value = text;
        errorText.value = "";
      } catch (error) {
        errorText.value = `读取剪贴板失败：${(error == null ? void 0 : error.message) ?? "未知错误"}`;
      }
    }
    function swapLanguages() {
      const nextSource = targetLang.value;
      const nextTarget = sourceLang.value === "auto" ? targetLang.value === "zh" ? "en" : "zh" : sourceLang.value;
      sourceLang.value = nextSource;
      targetLang.value = nextTarget;
      if (targetText.value) {
        sourceText.value = targetText.value;
        targetText.value = "";
        retranslate();
      }
    }
    function handleEnter(action) {
      if (!action || action.type === "img" || action.type === "file") return;
      const text = String(action.payload ?? "").trim();
      if (!text || text === lastHandledText) return;
      lastHandledText = text;
      sourceText.value = text;
      retranslate();
    }
    function handleSaveSettings(next) {
      settings.value = { ...settings.value, ...next };
      persistSettings();
      showSettings.value = false;
      retranslate();
    }
    function handleKeydown(event) {
      var _a, _b;
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        retranslate();
        return;
      }
      if (event.key !== "Escape") return;
      if (showSettings.value) {
        showSettings.value = false;
        return;
      }
      if (isBusy.value) {
        stopTranslate();
        return;
      }
      (_b = (_a = props.api) == null ? void 0 : _a.outPlugin) == null ? void 0 : _b.call(_a);
    }
    watch(targetLang, (value) => {
      settings.value.targetLang = value;
      persistSettings();
      if (targetText.value) retranslate();
    });
    watch(sourceLang, (value) => {
      settings.value.sourceLang = value;
      persistSettings();
    });
    onMounted(() => {
      var _a, _b, _c, _d, _e;
      isDark.value = Boolean((_b = (_a = props.api) == null ? void 0 : _a.isDarkColors) == null ? void 0 : _b.call(_a));
      settings.value = readStoredSettings();
      sourceLang.value = settings.value.sourceLang;
      targetLang.value = settings.value.targetLang;
      const initial = String(props.initialText ?? "").trim();
      const action = ((_d = (_c = props.api) == null ? void 0 : _c.getEnterAction) == null ? void 0 : _d.call(_c)) ?? props.enterAction;
      const payload = action && action.type !== "img" && action.type !== "file" ? String(action.payload ?? "").trim() : "";
      const text = initial || payload;
      if (text) {
        lastHandledText = text;
        sourceText.value = text;
        retranslate();
      }
      const api = props.api;
      if (api) {
        if (typeof api.onPluginEnter === "function") cleanupCallbacks.push(api.onPluginEnter(handleEnter));
        if (typeof api.onThemeChange === "function") {
          cleanupCallbacks.push(api.onThemeChange((theme) => {
            isDark.value = theme === "dark";
          }));
        }
        if (typeof api.onPluginOut === "function") cleanupCallbacks.push(api.onPluginOut(stopTranslate));
        (_e = api.setSubtitle) == null ? void 0 : _e.call(api, settings.value.model || DEFAULT_MODEL);
      }
    });
    onBeforeUnmount(() => {
      var _a, _b;
      cleanupCallbacks.splice(0).forEach((cleanup) => {
        if (typeof cleanup === "function") cleanup();
      });
      if (copyTimer) clearTimeout(copyTimer);
      stopTranslate();
      (_b = (_a = props.api) == null ? void 0 : _a.setDetachPayload) == null ? void 0 : _b.call(_a, null);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", {
        class: normalizeClass(["at", { "at--dark": isDark.value }]),
        tabindex: "-1",
        onKeydown: handleKeydown
      }, [
        createElementVNode("header", _hoisted_1, [
          createElementVNode("div", _hoisted_2, [
            withDirectives(createElementVNode("select", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => sourceLang.value = $event),
              class: "at__select",
              title: "源语言"
            }, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(SOURCE_LANGUAGES), (item) => {
                return openBlock(), createElementBlock("option", {
                  key: item.code,
                  value: item.code
                }, toDisplayString(item.label), 9, _hoisted_3);
              }), 128))
            ], 512), [
              [vModelSelect, sourceLang.value]
            ]),
            createElementVNode("button", {
              class: "at__swap",
              type: "button",
              title: "交换翻译方向",
              onClick: swapLanguages
            }, "⇄"),
            withDirectives(createElementVNode("select", {
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => targetLang.value = $event),
              class: "at__select",
              title: "目标语言"
            }, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(unref(LANGUAGES), (item) => {
                return openBlock(), createElementBlock("option", {
                  key: item.code,
                  value: item.code
                }, toDisplayString(item.label), 9, _hoisted_4);
              }), 128))
            ], 512), [
              [vModelSelect, targetLang.value]
            ])
          ]),
          createElementVNode("div", _hoisted_5, [
            createElementVNode("span", _hoisted_6, toDisplayString(settings.value.model || unref(DEFAULT_MODEL)), 1),
            createElementVNode("button", {
              class: "at__icon",
              type: "button",
              title: "设置",
              onClick: _cache[2] || (_cache[2] = ($event) => showSettings.value = true)
            }, "⚙")
          ])
        ]),
        createElementVNode("div", _hoisted_7, [
          createElementVNode("section", _hoisted_8, [
            createElementVNode("div", _hoisted_9, [
              _cache[5] || (_cache[5] = createElementVNode("span", null, "原文", -1)),
              createElementVNode("span", _hoisted_10, [
                createElementVNode("button", {
                  type: "button",
                  onClick: pasteFromClipboard
                }, "粘贴"),
                createElementVNode("em", null, toDisplayString(sourceText.value.length), 1)
              ])
            ]),
            withDirectives(createElementVNode("textarea", {
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => sourceText.value = $event),
              class: "at__input",
              placeholder: "输入或粘贴要翻译的内容，Ctrl + Enter 立即翻译",
              spellcheck: "false"
            }, null, 512), [
              [vModelText, sourceText.value]
            ])
          ]),
          createElementVNode("section", _hoisted_11, [
            createElementVNode("div", _hoisted_12, [
              _cache[6] || (_cache[6] = createElementVNode("span", null, "译文", -1)),
              createElementVNode("span", _hoisted_13, [
                createElementVNode("em", null, toDisplayString(targetText.value.length), 1)
              ])
            ]),
            createElementVNode("div", {
              ref_key: "targetRef",
              ref: targetRef,
              class: normalizeClass(["at__output", { "is-empty": !targetText.value }])
            }, [
              targetText.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createTextVNode(toDisplayString(targetText.value), 1),
                status.value === "streaming" ? (openBlock(), createElementBlock("span", _hoisted_14)) : createCommentVNode("", true)
              ], 64)) : isBusy.value ? (openBlock(), createElementBlock("span", _hoisted_15, "正在翻译…")) : (openBlock(), createElementBlock("span", _hoisted_16, "译文会逐字出现在这里"))
            ], 2)
          ])
        ]),
        createElementVNode("footer", _hoisted_17, [
          createElementVNode("div", _hoisted_18, [
            createElementVNode("span", {
              class: normalizeClass(["at__dot", `is-${status.value}`])
            }, null, 2),
            createElementVNode("span", null, toDisplayString(statusText.value), 1),
            retryHint.value ? (openBlock(), createElementBlock("span", _hoisted_19, toDisplayString(retryHint.value), 1)) : errorText.value ? (openBlock(), createElementBlock("span", _hoisted_20, toDisplayString(errorText.value), 1)) : createCommentVNode("", true)
          ]),
          createElementVNode("div", _hoisted_21, [
            isBusy.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              type: "button",
              onClick: stopTranslate
            }, "停止")) : (openBlock(), createElementBlock("button", {
              key: 1,
              type: "button",
              onClick: retranslate
            }, "重新翻译")),
            createElementVNode("button", {
              class: "is-primary",
              type: "button",
              disabled: !targetText.value,
              onClick: copyTarget
            }, toDisplayString(copied.value ? "已复制" : "复制译文"), 9, _hoisted_22)
          ])
        ]),
        showSettings.value ? (openBlock(), createBlock(SettingsPanel, {
          key: 0,
          settings: settings.value,
          onSave: handleSaveSettings,
          onClose: _cache[4] || (_cache[4] = ($event) => showSettings.value = false)
        }, null, 8, ["settings"])) : createCommentVNode("", true)
      ], 34);
    };
  }
});
const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d89d8c8f"]]);
export {
  App as default
};
