if (typeof document !== 'undefined') {
  const pluginStyleId = "atoolbox-plugin-style-tcipher_decoder"
  // 插件样式节点 ID。
  let pluginStyle = document.getElementById(pluginStyleId)
  // 宿主页面中已有的插件样式节点。
  if (!pluginStyle) {
    pluginStyle = document.createElement('style')
    pluginStyle.id = pluginStyleId
    document.head.appendChild(pluginStyle)
  }
  pluginStyle.textContent = "\n* { box-sizing: border-box;\n}\n.decoder-shell[data-v-b318fc4f] { display: flex; flex-direction: column; min-height: 0; height: 100%; max-height: 100%; padding: 0 0 64px; overflow: hidden; overscroll-behavior: none; color: #17252b; background: #f7f7f8; font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n}\n.workspace-grid[data-v-b318fc4f], .result-card[data-v-b318fc4f] { width: 100%; margin: 0 auto;\n}\n.button[data-v-b318fc4f]:active { transform: scale(.97);\n}\n.workspace-grid[data-v-b318fc4f] { display: grid; flex: 1; grid-template-columns: 1fr 1fr; gap: 14px; min-height: 0; margin-bottom: 0;\n}\n.card[data-v-b318fc4f] { border: 1px solid #e0e3e6; border-radius: 20px; background: rgba(255,255,255,.88); box-shadow: 0 14px 30px rgba(30,42,52,.08);\n}\n.editor-card[data-v-b318fc4f], .status-card[data-v-b318fc4f] { position: relative; display: flex; flex-direction: column; min-height: 0; height: 100%; padding: 0; overflow: hidden;\n}.result-card[data-v-b318fc4f] { display: none;\n}\n.card-heading[data-v-b318fc4f] { display: flex; justify-content: space-between; align-items: center; min-height: 54px; padding: 0 18px; border-bottom: 1px solid #e5e6e8;\n}\n.section-kicker[data-v-b318fc4f] { display: none;\n}.card h2[data-v-b318fc4f] { margin: 0; color: #17232c; font-size: 16px; font-weight: 700;\n}.counter[data-v-b318fc4f] { color: #64727c; font-size: 13px;\n}\n.cipher-editor[data-v-b318fc4f] { display: block; flex: 1; width: 100%; height: auto; min-height: 0; margin: 0; padding: 18px 18px; border: 0; outline: none; resize: none; overflow: auto; color: #22333e; background: transparent; font: 14px/1.6 ui-monospace, SFMono-Regular, Consolas, monospace;\n}.cipher-editor[data-v-b318fc4f]::placeholder { color: #a6b0ba; font: 14px/1.6 -apple-system, BlinkMacSystemFont, \"PingFang SC\", sans-serif;\n}\n.editor-actions[data-v-b318fc4f], .format-note[data-v-b318fc4f] { display: none;\n}\n.metric-grid[data-v-b318fc4f] { display: none;\n}\n.status-card .card-heading[data-v-b318fc4f] { border-bottom: 1px solid #e5e6e8;\n}.status-pill[data-v-b318fc4f] { padding: 6px 10px; border-radius: 99px; color: #6f7c84; background: #f2f3f4; font-size: 12px; font-weight: 700;\n}.status-pill i[data-v-b318fc4f] { display: inline-block; width: 6px; height: 6px; margin-right: 6px; border-radius: 50%; background: #a4afb5;\n}.status-success[data-v-b318fc4f] { color: #277e68; background: #e8f7f0;\n}.status-success i[data-v-b318fc4f] { background: #35ad8a;\n}.status-danger[data-v-b318fc4f] { color: #a84e4e; background: #fff0ef;\n}.status-danger i[data-v-b318fc4f] { background: #d85d5d;\n}\n.notice[data-v-b318fc4f] { display: none;\n}\n.result-card[data-v-b318fc4f] { display: none;\n}\n.result-tabs[data-v-b318fc4f] { display: flex; flex: 0 0 auto; gap: 14px; padding: 0 18px; border-bottom: 1px solid #e9ebed;\n}.result-tabs button[data-v-b318fc4f] { position: relative; padding: 13px 0 10px; border: 0; color: #9aa3aa; background: transparent; font-size: 12px; font-weight: 600; cursor: pointer;\n}.result-tabs button[data-v-b318fc4f]::after { position: absolute; right: 0; bottom: -1px; left: 0; height: 2px; background: transparent; content: '';\n}.result-tabs button.active[data-v-b318fc4f] { color: #202d37;\n}.result-tabs button.active[data-v-b318fc4f]::after { background: #4f89f5;\n}.result-body[data-v-b318fc4f] { flex: 1; height: auto; min-height: 0; padding: 18px; overflow: auto;\n}.result-body pre[data-v-b318fc4f] { max-height: 100%; margin: 0; overflow: auto; color: #22333e; font: 12px/1.6 ui-monospace, SFMono-Regular, Consolas, monospace; white-space: pre-wrap; word-break: break-word;\n}.result-body .table-wrap[data-v-b318fc4f] { max-height: 100%; overflow: auto; border: 1px solid #edf0f2; border-radius: 7px;\n}.result-body table[data-v-b318fc4f] { width: 100%; border-collapse: collapse; font-size: 11px;\n}.result-body th[data-v-b318fc4f], .result-body td[data-v-b318fc4f] { padding: 8px; border-bottom: 1px solid #edf0f2; text-align: left; vertical-align: top;\n}.result-body thead th[data-v-b318fc4f] { color: #7d8a93; background: #f8f9fa;\n}.result-body .key-column[data-v-b318fc4f] { width: 25%;\n}.result-body .type-column[data-v-b318fc4f] { width: 52px; text-align: right;\n}.result-body .cell-value[data-v-b318fc4f] { white-space: pre-wrap; word-break: break-word;\n}.result-body .empty-state[data-v-b318fc4f] { color: #a3adb4; font-size: 13px;\n}.expand-button[data-v-b318fc4f], .row-action[data-v-b318fc4f] { border: 0; color: #4787eb; background: transparent; font-size: 11px; cursor: pointer;\n}.expand-button[data-v-b318fc4f] { display: block; margin: 12px auto 0;\n}.result-notice[data-v-b318fc4f] { flex: 0 0 auto; margin: 0 18px; padding: 9px 0; color: #9aa4ab; font-size: 11px; border-top: 1px solid #edf0f2;\n}.result-notice-error[data-v-b318fc4f] { color: #bf5555;\n}\n.action-bar[data-v-b318fc4f] { position: fixed; right: 0; bottom: 0; left: 0; z-index: 4; display: flex; justify-content: space-between; align-items: center; min-height: 64px; padding: 0 18px; border-top: 1px solid rgba(224,228,232,.9); background: rgba(255,255,255,.84); box-shadow: 0 -8px 22px rgba(30,42,52,.05); backdrop-filter: blur(18px) saturate(130%);\n}.summary[data-v-b318fc4f] { color: #697881; font-size: 13px;\n}.action-group[data-v-b318fc4f] { display: flex; gap: 10px;\n}.execute-button[data-v-b318fc4f] { min-width: 102px; min-height: 40px; border-radius: 21px; color: #fff; background: #1689f4; border-color: #1689f4; box-shadow: 0 7px 16px rgba(22,137,244,.18);\n}.action-bar .button-outline[data-v-b318fc4f] { min-height: 40px; padding: 0 16px; border-radius: 21px; color: #9ba3a9; border-color: #e0e4e7; background: #fff;\n}\n@media (max-width: 760px) {\n.decoder-shell[data-v-b318fc4f] { padding: 0 0 60px;\n}.workspace-grid[data-v-b318fc4f] { grid-template-columns: 1fr; gap: 12px;\n}.editor-card[data-v-b318fc4f], .status-card[data-v-b318fc4f] { min-height: 0;\n}.cipher-editor[data-v-b318fc4f] { padding: 16px;\n}.card-heading[data-v-b318fc4f] { min-height: 52px; padding: 0 16px;\n}.editor-actions[data-v-b318fc4f] { left: 18px;\n}.metric-grid[data-v-b318fc4f] { padding: 16px;\n}.metric[data-v-b318fc4f] { padding: 0 8px;\n}.metric strong[data-v-b318fc4f] { font-size: 17px;\n}.notice[data-v-b318fc4f] { margin: 16px;\n}.result-tabs[data-v-b318fc4f] { gap: 12px; padding: 0 16px;\n}.result-body[data-v-b318fc4f] { padding: 14px 16px;\n}.result-notice[data-v-b318fc4f] { margin: 0 16px;\n}.action-bar[data-v-b318fc4f] { min-height: 60px; padding: 0 12px;\n}.summary[data-v-b318fc4f] { font-size: 11px;\n}.action-group[data-v-b318fc4f] { gap: 6px;\n}.action-bar .button-outline[data-v-b318fc4f] { display: none;\n}.execute-button[data-v-b318fc4f] { min-width: 96px; min-height: 38px;\n}\n}\n"
}

const VueRuntime = window.Vue;
if (!VueRuntime) throw new Error("未找到 window.Vue，请通过 AToolBox 客户端加载插件");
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
VueRuntime.createBlock;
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
VueRuntime.reactive;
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
VueRuntime.unref;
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
VueRuntime.vModelDynamic;
VueRuntime.vModelRadio;
VueRuntime.vModelSelect;
const vModelText = VueRuntime.vModelText;
VueRuntime.vShow;
VueRuntime.version;
VueRuntime.warn;
VueRuntime.watch;
VueRuntime.watchEffect;
VueRuntime.watchPostEffect;
VueRuntime.watchSyncEffect;
VueRuntime.withAsyncContext;
VueRuntime.withCtx;
VueRuntime.withDefaults;
const withDirectives = VueRuntime.withDirectives;
VueRuntime.withKeys;
VueRuntime.withMemo;
VueRuntime.withModifiers;
VueRuntime.withScopeId;
const _export_sfc = (sfc, props) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props) {
    target[key] = val;
  }
  return target;
};
const _hoisted_1 = { class: "decoder-shell" };
const _hoisted_2 = { class: "workspace-grid" };
const _hoisted_3 = { class: "card editor-card" };
const _hoisted_4 = { class: "card-heading" };
const _hoisted_5 = { class: "counter" };
const _hoisted_6 = { class: "editor-actions" };
const _hoisted_7 = ["disabled"];
const _hoisted_8 = { class: "card status-card" };
const _hoisted_9 = { class: "card-heading" };
const _hoisted_10 = { class: "counter" };
const _hoisted_11 = {
  class: "result-tabs",
  "aria-label": "结果类型"
};
const _hoisted_12 = { class: "result-body" };
const _hoisted_13 = {
  key: 0,
  class: "table-wrap"
};
const _hoisted_14 = { class: "key-column" };
const _hoisted_15 = { class: "cell-value" };
const _hoisted_16 = { class: "type-column" };
const _hoisted_17 = ["onClick"];
const _hoisted_18 = {
  key: 1,
  class: "empty-state"
};
const _hoisted_19 = { class: "action-bar" };
const _hoisted_20 = { class: "summary" };
const _hoisted_21 = { class: "action-group" };
const _hoisted_22 = ["disabled"];
const _hoisted_23 = ["disabled"];
const DEFAULT_CIPHER = "V1.1.0@@JGUGxhdCUyVG91cmw9JTExNDMwJTJGRlQyNDA3MzFORF9fPTQzUjAxJl9fUk1FX189MTc4MDEmX19USU==@@@@@@@@MzkyNDE3OQ";
const TEXT_PREVIEW_LIMIT = 16e3;
const PARAM_PREVIEW_LIMIT = 120;
const ROW_PREVIEW_LIMIT = 200;
const _sfc_main = {
  __name: "App",
  props: {
    /** 宿主传入的插件运行参数与公开 API。 */
    config: { type: Object, default: () => ({}) },
    /** 插件打开时由宿主传入的文本。 */
    initialText: { type: String, default: "" },
    /** 当前进入动作，通常包含命中的文本载荷。 */
    enterAction: { type: Object, default: null },
    /** 宿主公开插件 API。 */
    api: { type: Object, default: null }
  },
  setup(__props) {
    const props = __props;
    const cipherInput = ref("");
    const rawOutput = ref("");
    const uriOutput = ref("");
    const jsonOutput = ref("");
    const paramsRows = ref([]);
    const paramsObject = ref({});
    const paramsMessage = ref("");
    const errorMessage = ref("");
    const activeTab = ref("uri");
    const decoding = ref(false);
    const notice = ref("");
    const rawExpanded = ref(false);
    const uriExpanded = ref(false);
    const jsonExpanded = ref(false);
    const rowsExpanded = ref(false);
    const expandedRows = ref({});
    let removeEnterListener = null;
    computed(() => rawExpanded.value ? rawOutput.value : rawOutput.value.slice(0, TEXT_PREVIEW_LIMIT));
    const uriPreview = computed(() => uriExpanded.value ? uriOutput.value : uriOutput.value.slice(0, TEXT_PREVIEW_LIMIT));
    const jsonPreview = computed(() => jsonExpanded.value ? jsonOutput.value : jsonOutput.value.slice(0, TEXT_PREVIEW_LIMIT));
    const visibleRows = computed(() => rowsExpanded.value ? paramsRows.value : paramsRows.value.slice(0, ROW_PREVIEW_LIMIT));
    computed(() => rawOutput.value.length > TEXT_PREVIEW_LIMIT);
    const hasUriOverflow = computed(() => uriOutput.value.length > TEXT_PREVIEW_LIMIT);
    const hasJsonOverflow = computed(() => jsonOutput.value.length > TEXT_PREVIEW_LIMIT);
    const hasRowsOverflow = computed(() => paramsRows.value.length > ROW_PREVIEW_LIMIT);
    const inputLength = computed(() => cipherInput.value.length);
    const outputLength = computed(() => uriOutput.value.length);
    computed(() => errorMessage.value ? "解码失败" : uriOutput.value ? "已完成" : "等待输入");
    computed(() => errorMessage.value ? "danger" : uriOutput.value ? "success" : "idle");
    function notifyUser(message, title = "TCipher 解码器", useSystemNotification = false) {
      notice.value = message;
      if (useSystemNotification && props.api && typeof props.api.showNotification === "function") {
        try {
          Promise.resolve(props.api.showNotification(message, title)).catch(() => {
          });
        } catch (error) {
          return;
        }
      }
    }
    function base64DecodeUtf8(input) {
      const cleaned = input.replace(/[^A-Za-z0-9+/=]/g, "");
      let binary = "";
      try {
        binary = atob(cleaned);
      } catch (error) {
        throw new Error("Base64 内容不合法，无法解码");
      }
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      if (typeof TextDecoder !== "undefined") {
        return new TextDecoder("utf-8").decode(bytes);
      }
      const encodedBytes = [];
      for (let index = 0; index < binary.length; index += 1) {
        encodedBytes.push(`%${binary.charCodeAt(index).toString(16).padStart(2, "0")}`);
      }
      return decodeURIComponent(encodedBytes.join(""));
    }
    function decodeTcipher(input) {
      const text = input.trim();
      if (!text) return "";
      const versionMatch = text.match(/^V\d+\.\d+\.\d+@@/);
      const version = versionMatch ? versionMatch[0] : "";
      let body = version ? text.slice(version.length) : text;
      const bodyLength = body.length;
      const segmentSize = Math.ceil(bodyLength * 0.1);
      if (segmentSize <= 0) return "";
      const segments = [];
      for (let index = 0; index * segmentSize < bodyLength; index += 1) {
        const start = index * segmentSize;
        const end = (index + 1) * segmentSize;
        if (body.length < end) {
          body += "@".repeat(end - body.length);
        }
        const segment = body.slice(start, end);
        if (index % 2 === 1) {
          segments.push(segments[index - 1]);
          segments[index - 1] = segment;
        } else {
          segments.push(segment);
        }
      }
      const base64 = segments.join("").split("@").join("");
      const decoded = base64DecodeUtf8(base64);
      try {
        const parsed = JSON.parse(decoded);
        if (parsed && Object.prototype.hasOwnProperty.call(parsed, "Data")) {
          return typeof parsed.Data === "string" ? parsed.Data : JSON.stringify(parsed.Data, null, 2);
        }
        return JSON.stringify(parsed, null, 2);
      } catch (error) {
        return decoded;
      }
    }
    function decodeUrlText(text) {
      try {
        return decodeURIComponent(text.replace(/\+/g, "%20"));
      } catch (error) {
        return text;
      }
    }
    function parseParams(text) {
      const queryStart = text.indexOf("?");
      const query = queryStart >= 0 ? text.slice(queryStart + 1) : text;
      const rows = [];
      const object = {};
      const params = new URLSearchParams(query);
      params.forEach((value, key) => {
        rows.push({ key, value });
        if (Object.prototype.hasOwnProperty.call(object, key)) {
          object[key] = Array.isArray(object[key]) ? object[key].concat(value) : [object[key], value];
        } else {
          object[key] = value;
        }
      });
      paramsRows.value = rows;
      paramsObject.value = object;
      paramsMessage.value = rows.length ? "" : "没有识别到 key=value 参数";
    }
    function formatJsonResult(text, object) {
      try {
        return JSON.stringify(JSON.parse(text), null, 2);
      } catch (error) {
        return Object.keys(object).length ? JSON.stringify(object, null, 2) : "";
      }
    }
    function resetView() {
      rawExpanded.value = false;
      uriExpanded.value = false;
      jsonExpanded.value = false;
      rowsExpanded.value = false;
      expandedRows.value = {};
    }
    function runDecode() {
      if (decoding.value) return;
      decoding.value = true;
      errorMessage.value = "";
      notice.value = "";
      try {
        rawOutput.value = decodeTcipher(cipherInput.value);
        uriOutput.value = decodeUrlText(rawOutput.value);
        parseParams(uriOutput.value);
        jsonOutput.value = formatJsonResult(uriOutput.value, paramsObject.value);
        resetView();
        activeTab.value = "uri";
        if (rawOutput.value) {
          notifyUser("已完成 TCipher 解码");
        } else {
          notifyUser("请输入 TCipher 密文");
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        rawOutput.value = message;
        uriOutput.value = "";
        jsonOutput.value = "";
        paramsRows.value = [];
        paramsObject.value = {};
        paramsMessage.value = "";
        errorMessage.value = message;
        resetView();
        activeTab.value = "uri";
        notifyUser(message);
      } finally {
        decoding.value = false;
      }
    }
    function loadExample() {
      cipherInput.value = DEFAULT_CIPHER;
      runDecode();
    }
    function clearAll() {
      cipherInput.value = "";
      rawOutput.value = "";
      uriOutput.value = "";
      jsonOutput.value = "";
      paramsRows.value = [];
      paramsObject.value = {};
      paramsMessage.value = "";
      errorMessage.value = "";
      notice.value = "";
      resetView();
    }
    function cellText(row, index) {
      if (expandedRows.value[index] || row.value.length <= PARAM_PREVIEW_LIMIT) return row.value;
      return `${row.value.slice(0, PARAM_PREVIEW_LIMIT)}…`;
    }
    function toggleRow(index) {
      expandedRows.value = { ...expandedRows.value, [index]: !expandedRows.value[index] };
    }
    async function copyActive() {
      const text = activeTab.value === "raw" ? rawOutput.value : activeTab.value === "uri" ? uriOutput.value : activeTab.value === "json" ? jsonOutput.value : JSON.stringify(paramsObject.value, null, 2);
      if (!text) {
        notifyUser("暂无内容可复制");
        return;
      }
      let copied = false;
      try {
        if (props.api && typeof props.api.copyText === "function") {
          copied = await props.api.copyText(text);
        } else if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }
      if (copied) {
        notifyUser("已复制当前结果", "TCipher 解码器", true);
      } else {
        notifyUser("复制失败，请检查剪贴板权限");
      }
    }
    async function pasteFromClipboard() {
      if (!props.api || typeof props.api.readClipboardText !== "function") {
        notifyUser("当前环境不支持读取剪贴板");
        return;
      }
      let text = "";
      try {
        text = await props.api.readClipboardText();
      } catch (error) {
        notifyUser("读取剪贴板失败，请检查权限");
        return;
      }
      if (!text) {
        notifyUser("剪贴板中没有可用文本");
        return;
      }
      cipherInput.value = text;
      runDecode();
    }
    function initializeEntry() {
      const action = props.api && typeof props.api.getEnterAction === "function" ? props.api.getEnterAction() : props.enterAction;
      if (props.initialText) {
        cipherInput.value = props.initialText;
      } else if (action && action.type !== "img" && action.payload) {
        cipherInput.value = action.payload;
      } else {
        cipherInput.value = DEFAULT_CIPHER;
      }
      runDecode();
      if (props.api && typeof props.api.onPluginEnter === "function") {
        removeEnterListener = props.api.onPluginEnter((nextAction) => {
          if (!nextAction || nextAction.type === "img" || typeof nextAction.payload !== "string" || !nextAction.payload) return;
          cipherInput.value = nextAction.payload;
          runDecode();
        });
      }
    }
    onMounted(initializeEntry);
    onBeforeUnmount(() => {
      if (typeof removeEnterListener === "function") removeEnterListener();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("main", _hoisted_1, [
        createElementVNode("section", _hoisted_2, [
          createElementVNode("article", _hoisted_3, [
            createElementVNode("div", _hoisted_4, [
              _cache[7] || (_cache[7] = createElementVNode("div", null, [
                createElementVNode("span", { class: "section-kicker" }, "INPUT"),
                createElementVNode("h2", null, "输入")
              ], -1)),
              createElementVNode("span", _hoisted_5, toDisplayString(inputLength.value.toLocaleString()) + " chars", 1)
            ]),
            withDirectives(createElementVNode("textarea", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => cipherInput.value = $event),
              class: "cipher-editor",
              spellcheck: "false",
              placeholder: "输入需要进行 TCipher 解码的密文",
              "aria-label": "TCipher 密文"
            }, null, 512), [
              [vModelText, cipherInput.value]
            ]),
            createElementVNode("div", _hoisted_6, [
              createElementVNode("button", {
                class: "button button-primary",
                type: "button",
                disabled: decoding.value,
                onClick: runDecode
              }, [
                _cache[8] || (_cache[8] = createElementVNode("span", { class: "button-icon" }, "↯", -1)),
                createTextVNode(toDisplayString(decoding.value ? "解码中…" : "开始解码"), 1)
              ], 8, _hoisted_7),
              createElementVNode("button", {
                class: "button",
                type: "button",
                onClick: pasteFromClipboard
              }, "读取剪贴板"),
              createElementVNode("button", {
                class: "button button-quiet",
                type: "button",
                onClick: loadExample
              }, "载入示例"),
              createElementVNode("button", {
                class: "button button-quiet",
                type: "button",
                onClick: clearAll
              }, "清空")
            ])
          ]),
          createElementVNode("article", _hoisted_8, [
            createElementVNode("div", _hoisted_9, [
              _cache[9] || (_cache[9] = createElementVNode("div", null, [
                createElementVNode("span", { class: "section-kicker" }, "OUTPUT"),
                createElementVNode("h2", null, "结果")
              ], -1)),
              createElementVNode("span", _hoisted_10, toDisplayString(outputLength.value.toLocaleString()) + " 字符", 1)
            ]),
            createElementVNode("nav", _hoisted_11, [
              createElementVNode("button", {
                type: "button",
                class: normalizeClass({ active: activeTab.value === "uri" }),
                onClick: _cache[1] || (_cache[1] = ($event) => activeTab.value = "uri")
              }, "解码", 2),
              createElementVNode("button", {
                type: "button",
                class: normalizeClass({ active: activeTab.value === "json" }),
                onClick: _cache[2] || (_cache[2] = ($event) => activeTab.value = "json")
              }, "JSON 格式", 2),
              createElementVNode("button", {
                type: "button",
                class: normalizeClass({ active: activeTab.value === "params" }),
                onClick: _cache[3] || (_cache[3] = ($event) => activeTab.value = "params")
              }, "参数表", 2)
            ]),
            createElementVNode("div", _hoisted_12, [
              activeTab.value === "uri" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createElementVNode("pre", null, toDisplayString(uriPreview.value || "暂无 URL 解码结果"), 1),
                hasUriOverflow.value ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "expand-button",
                  type: "button",
                  onClick: _cache[4] || (_cache[4] = ($event) => uriExpanded.value = !uriExpanded.value)
                }, toDisplayString(uriExpanded.value ? "收起预览" : `展开全部 ${uriOutput.value.length.toLocaleString()} 字符`), 1)) : createCommentVNode("", true)
              ], 64)) : activeTab.value === "json" ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createElementVNode("pre", null, toDisplayString(jsonPreview.value || "暂无 JSON 格式结果"), 1),
                hasJsonOverflow.value ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "expand-button",
                  type: "button",
                  onClick: _cache[5] || (_cache[5] = ($event) => jsonExpanded.value = !jsonExpanded.value)
                }, toDisplayString(jsonExpanded.value ? "收起预览" : `展开全部 ${jsonOutput.value.length.toLocaleString()} 字符`), 1)) : createCommentVNode("", true)
              ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [
                paramsRows.value.length ? (openBlock(), createElementBlock("div", _hoisted_13, [
                  createElementVNode("table", null, [
                    _cache[10] || (_cache[10] = createElementVNode("thead", null, [
                      createElementVNode("tr", null, [
                        createElementVNode("th", { class: "key-column" }, "参数"),
                        createElementVNode("th", null, "值"),
                        createElementVNode("th", { class: "type-column" }, "操作")
                      ])
                    ], -1)),
                    createElementVNode("tbody", null, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(visibleRows.value, (row, index) => {
                        return openBlock(), createElementBlock("tr", {
                          key: `${row.key}-${index}`
                        }, [
                          createElementVNode("th", _hoisted_14, toDisplayString(row.key), 1),
                          createElementVNode("td", null, [
                            createElementVNode("span", _hoisted_15, toDisplayString(cellText(row, index)), 1)
                          ]),
                          createElementVNode("td", _hoisted_16, [
                            row.value.length > PARAM_PREVIEW_LIMIT ? (openBlock(), createElementBlock("button", {
                              key: 0,
                              class: "row-action",
                              type: "button",
                              onClick: ($event) => toggleRow(index)
                            }, toDisplayString(expandedRows.value[index] ? "收起" : "展开"), 9, _hoisted_17)) : createCommentVNode("", true)
                          ])
                        ]);
                      }), 128))
                    ])
                  ])
                ])) : (openBlock(), createElementBlock("p", _hoisted_18, toDisplayString(paramsMessage.value || "解码后会在这里显示查询参数。"), 1)),
                hasRowsOverflow.value ? (openBlock(), createElementBlock("button", {
                  key: 2,
                  class: "expand-button",
                  type: "button",
                  onClick: _cache[6] || (_cache[6] = ($event) => rowsExpanded.value = !rowsExpanded.value)
                }, toDisplayString(rowsExpanded.value ? "收起参数表" : `显示全部 ${paramsRows.value.length.toLocaleString()} 条参数`), 1)) : createCommentVNode("", true)
              ], 64))
            ]),
            createElementVNode("div", {
              class: normalizeClass(["result-notice", { "result-notice-error": errorMessage.value }])
            }, toDisplayString(notice.value || (errorMessage.value ? "密文无法解码，请检查输入格式。" : "解码结果会显示在这里。")), 3)
          ])
        ]),
        createElementVNode("footer", _hoisted_19, [
          createElementVNode("span", _hoisted_20, "输入 " + toDisplayString(inputLength.value.toLocaleString()) + " · 输出 " + toDisplayString(outputLength.value.toLocaleString()) + " 字符", 1),
          createElementVNode("div", _hoisted_21, [
            createElementVNode("button", {
              class: "button button-outline",
              type: "button",
              disabled: !rawOutput.value && !uriOutput.value && !paramsRows.value.length,
              onClick: copyActive
            }, "复制结果", 8, _hoisted_22),
            createElementVNode("button", {
              class: "button button-primary execute-button",
              type: "button",
              disabled: decoding.value,
              onClick: runDecode
            }, toDisplayString(decoding.value ? "处理中…" : "执行转换"), 9, _hoisted_23)
          ])
        ])
      ]);
    };
  }
};
const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-b318fc4f"]]);
export {
  App as default
};
