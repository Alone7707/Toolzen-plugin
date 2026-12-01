/* 轻量撤销/重做：按文档快照记录，合并 500ms 内的连续输入。
 * 相比 @codemirror/commands 的 history，实现更小，也足够覆盖 Markdown 编辑场景。
 */

import { EditorView } from '@codemirror/view'

const MAX_STEPS = 200
const MERGE_WINDOW = 500

/** 创建一个历史记录器。 */
export function createHistory() {
  /** 快照栈：{ doc, selection, time }。 */
  const undoStack = []
  /** 重做栈。 */
  const redoStack = []
  /** 上一次快照时间，用于合并连续输入。 */
  let lastTime = 0
  /** 正在应用历史，避免递归记录。 */
  let applying = false

  /**
   * 记录一次快照。
   * 传入的是「变更之前」的文档与选区：撤销栈里存的永远是编辑前状态，
   * undo 时直接取栈顶即可回到上一步。
   */
  function record(previousDoc, previousSelection, { merge = false } = {}) {
    if (applying) return
    const now = Date.now()
    const snapshot = {
      doc: previousDoc,
      selection: previousSelection,
      time: now
    }
    const top = undoStack[undoStack.length - 1]
    // 连续输入合并：保留最早的那份，避免每个字符压一层。
    if (merge && top && now - lastTime < MERGE_WINDOW) {
      lastTime = now
      redoStack.length = 0
      return
    }
    undoStack.push(snapshot)
    if (undoStack.length > MAX_STEPS) undoStack.shift()
    redoStack.length = 0
    lastTime = now
  }

  /** 应用一个快照。 */
  function apply(view, snapshot) {
    applying = true
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: snapshot.doc },
      selection: { anchor: Math.min(snapshot.selection.anchor, snapshot.doc.length), head: Math.min(snapshot.selection.head, snapshot.doc.length) },
      scrollIntoView: true
    })
    applying = false
  }

  /** 撤销：返回是否执行。 */
  function undo(view) {
    if (!undoStack.length) return false
    const current = {
      doc: view.state.doc.toString(),
      selection: { anchor: view.state.selection.main.anchor, head: view.state.selection.main.head },
      time: Date.now()
    }
    redoStack.push(current)
    const previous = undoStack.pop()
    apply(view, previous)
    lastTime = 0
    return true
  }

  /** 重做。 */
  function redo(view) {
    if (!redoStack.length) return false
    const current = {
      doc: view.state.doc.toString(),
      selection: { anchor: view.state.selection.main.anchor, head: view.state.selection.main.head },
      time: Date.now()
    }
    undoStack.push(current)
    const next = redoStack.pop()
    apply(view, next)
    lastTime = 0
    return true
  }

  return {
    record,
    undo,
    redo,
    canUndo: () => undoStack.length > 0,
    canRedo: () => redoStack.length > 0,
    clear: () => {
      undoStack.length = 0
      redoStack.length = 0
      lastTime = 0
    }
  }
}

/** 生成编辑器扩展：文档变化时记录「变更前」的快照，并回传可用性。 */
export function historyWatcher(recorder, onChange) {
  return EditorView.updateListener.of((update) => {
    if (update.docChanged) {
      const isTyping = update.transactions.some(
        (tr) => tr.isUserEvent('input.type') || tr.isUserEvent('delete')
      )
      // update.startState 是事务应用前的状态，正是撤销要回到的位置。
      const before = update.startState
      recorder.record(
        before.doc.toString(),
        { anchor: before.selection.main.anchor, head: before.selection.main.head },
        { merge: isTyping }
      )
    }
    if (update.docChanged && onChange) {
      onChange(recorder.canUndo(), recorder.canRedo())
    }
  })
}
