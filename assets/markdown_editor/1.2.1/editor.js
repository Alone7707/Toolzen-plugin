let Ze = [], Ts = [];
(() => {
  let n = "lc,34,7n,7,7b,19,,,,2,,2,,,20,b,1c,l,g,,2t,7,2,6,2,2,,4,z,,u,r,2j,b,1m,9,9,,o,4,,9,,3,,5,17,3,1n,9,16,o,,x,1i,3,,i,,7,a,2,t,3,1k,,,7,2,2,2,3,9,,a,2,q,,2,3,1k,,,5,4,2,2,3,3,,u,2,3,,b,3,1k,,,8,,3,,3,k,2,m,6,,3,1k,,,7,2,2,2,3,7,3,a,2,u,,1n,5,3,3,,4,9,,14,5,1j,,,7,,3,,4,7,2,b,2,t,3,1k,,,7,,3,,4,7,2,b,2,f,,c,4,1j,2,,7,,3,,4,9,,a,2,t,3,1y,,4,6,,,,8,i,2,1p,,,8,c,8,2q,,,a,b,7,21,2,r,,,,,,4,2,1d,k,,2,5,b,,10,9,,2u,b,,6,n,4,4,3,g,4,d,,,3,6,,f,,jj,3,qa,4,s,3,t,2,u,2,1s,w,9,,19,3,,,39,2,y,,3a,c,4,c,63,5,1l,a,,,,,2,o,2,,1c,1a,2,c,k,5,1b,h,12,9,c,3,u,d,1k,e,1c,k,48,3,,l,4,,6,,2,3,5i,1s,ek,,5f,x,2da,3,3x,,2o,w,fe,6,2x,2,n9w,4,,a,w,2,28,2,7k,,3,,4,,n,5,4,,2b,2,1e,i,q,i,d,,12,8,p,d,18,4,1b,e,10,,1v,e,c,,8,2,1a,,1f,,,3,2,2,5,2,,,15,5,5,2,6k,8,,2,fn4,,kh,g,g,g,a6,2,gt,,6a,,45,5,1ae,3,,2,5,4,14,3,4,,4l,2,fx,4,1t,5,8t,2,25,6,1y,b,1d,4,3e,3,1h,f,15,,2,2,a,4,19,b,7,,1p,3,10,e,g,2,18,,c,3,1c,e,8,4,,2,2k,c,6,,2,,4d,c,l,4,1j,2,,7,2,2,2,3,9,,a,2,2,7,3,5,1v,9,,,2,,,4,,5,,,e,2,2a,i,n,,29,k,6j,7,2,9,r,2,2a,h,2y,d,2t,3,2,a,74,f,6t,6,,2,2,4,,,,2,3x,7,2,7,3,,s,a,14,7,,4,8,,9,b,1a,g,5i,8,5j,8,,8,2a,m,,e,3e,6,3,,,2,,7,,,1u,5,,2,,5,9n,4,9,2,,,1c,7,3,5,n,,44l,,6,f,8ug,i,1xc,5,1n,7,t4,,,1j,7,4,29,,b,2,f57,2,3mp,1a,2,n,f2,5,3,6,8,8,2,7,u,4,44,3,1iz,1j,4,1e,8,,e,,m,5,,f,11s,7,,h,2,7,,2,,5,2s,,4g,7,af,,1p,4,e4,4,72,2,6r,,2,,7,2,5,,d6,7,31,7,240,5".split(",").map((t) => t ? parseInt(t, 36) : 1);
  for (let t = 0, e = 0; t < n.length; t++)
    (t % 2 ? Ts : Ze).push(e = e + n[t]);
})();
function $n(n) {
  if (n < 768) return !1;
  for (let t = 0, e = Ze.length; ; ) {
    let i = t + e >> 1;
    if (n < Ze[i]) e = i;
    else if (n >= Ts[i]) t = i + 1;
    else return !0;
    if (t == e) return !1;
  }
}
function Ki(n) {
  return n >= 127462 && n <= 127487;
}
const qi = 8205;
function jn(n, t, e = !0, i = !0) {
  return (e ? Ds : Yn)(n, t, i);
}
function Ds(n, t, e) {
  if (t == n.length) return t;
  t && Bs(n.charCodeAt(t)) && Rs(n.charCodeAt(t - 1)) && t--;
  let i = ze(n, t);
  for (t += $i(i); t < n.length; ) {
    let s = ze(n, t);
    if (i == qi || s == qi || e && $n(s))
      t += $i(s), i = s;
    else if (Ki(s)) {
      let r = 0, o = t - 2;
      for (; o >= 0 && Ki(ze(n, o)); )
        r++, o -= 2;
      if (r % 2 == 0) break;
      t += 2;
    } else
      break;
  }
  return t;
}
function Yn(n, t, e) {
  for (; t > 1; ) {
    let i = Ds(n, t - 2, e);
    if (i < t) return i;
    t--;
  }
  return 0;
}
function ze(n, t) {
  let e = n.charCodeAt(t);
  if (!Rs(e) || t + 1 == n.length) return e;
  let i = n.charCodeAt(t + 1);
  return Bs(i) ? (e - 55296 << 10) + (i - 56320) + 65536 : e;
}
function Bs(n) {
  return n >= 56320 && n < 57344;
}
function Rs(n) {
  return n >= 55296 && n < 56320;
}
function $i(n) {
  return n < 65536 ? 1 : 2;
}
class A {
  /**
  Get the line description around the given position.
  */
  lineAt(t) {
    if (t < 0 || t > this.length)
      throw new RangeError(`Invalid position ${t} in document of length ${this.length}`);
    return this.lineInner(t, !1, 1, 0);
  }
  /**
  Get the description for the given (1-based) line number.
  */
  line(t) {
    if (t < 1 || t > this.lines)
      throw new RangeError(`Invalid line number ${t} in ${this.lines}-line document`);
    return this.lineInner(t, !0, 1, 0);
  }
  /**
  Replace a range of the text with the given content.
  */
  replace(t, e, i) {
    [t, e] = Et(this, t, e);
    let s = [];
    return this.decompose(
      0,
      t,
      s,
      2
      /* Open.To */
    ), i.length && i.decompose(
      0,
      i.length,
      s,
      3
      /* Open.To */
    ), this.decompose(
      e,
      this.length,
      s,
      1
      /* Open.From */
    ), et.from(s, this.length - (e - t) + i.length);
  }
  /**
  Append another document to this one.
  */
  append(t) {
    return this.replace(this.length, this.length, t);
  }
  /**
  Retrieve the text between the given points.
  */
  slice(t, e = this.length) {
    [t, e] = Et(this, t, e);
    let i = [];
    return this.decompose(t, e, i, 0), et.from(i, e - t);
  }
  /**
  Test whether this text is equal to another instance.
  */
  eq(t) {
    if (t == this)
      return !0;
    if (t.length != this.length || t.lines != this.lines)
      return !1;
    let e = this.scanIdentical(t, 1), i = this.length - this.scanIdentical(t, -1), s = new Yt(this), r = new Yt(t);
    for (let o = e, l = e; ; ) {
      if (s.next(o), r.next(o), o = 0, s.lineBreak != r.lineBreak || s.done != r.done || s.value != r.value)
        return !1;
      if (l += s.value.length, s.done || l >= i)
        return !0;
    }
  }
  /**
  Iterate over the text. When `dir` is `-1`, iteration happens
  from end to start. This will return lines and the breaks between
  them as separate strings.
  */
  iter(t = 1) {
    return new Yt(this, t);
  }
  /**
  Iterate over a range of the text. When `from` > `to`, the
  iterator will run in reverse.
  */
  iterRange(t, e = this.length) {
    return new Es(this, t, e);
  }
  /**
  Return a cursor that iterates over the given range of lines,
  _without_ returning the line breaks between, and yielding empty
  strings for empty lines.
  
  When `from` and `to` are given, they should be 1-based line numbers.
  */
  iterLines(t, e) {
    let i;
    if (t == null)
      i = this.iter();
    else {
      e == null && (e = this.lines + 1);
      let s = this.line(t).from;
      i = this.iterRange(s, Math.max(s, e == this.lines + 1 ? this.length : e <= 1 ? 0 : this.line(e - 1).to));
    }
    return new Ls(i);
  }
  /**
  Return the document as a string, using newline characters to
  separate lines.
  */
  toString() {
    return this.sliceString(0);
  }
  /**
  Convert the document to an array of lines (which can be
  deserialized again via [`Text.of`](https://codemirror.net/6/docs/ref/#state.Text^of)).
  */
  toJSON() {
    let t = [];
    return this.flatten(t), t;
  }
  /**
  @internal
  */
  constructor() {
  }
  /**
  Create a `Text` instance for the given array of lines.
  */
  static of(t) {
    if (t.length == 0)
      throw new RangeError("A document must have at least one line");
    return t.length == 1 && !t[0] ? A.empty : t.length <= 32 ? new L(t) : et.from(L.split(t, []));
  }
}
class L extends A {
  constructor(t, e = Un(t)) {
    super(), this.text = t, this.length = e;
  }
  get lines() {
    return this.text.length;
  }
  get children() {
    return null;
  }
  lineInner(t, e, i, s) {
    for (let r = 0; ; r++) {
      let o = this.text[r], l = s + o.length;
      if ((e ? i : l) >= t)
        return new Gn(s, l, i, o);
      s = l + 1, i++;
    }
  }
  decompose(t, e, i, s) {
    let r = t <= 0 && e >= this.length ? this : new L(ji(this.text, t, e), Math.min(e, this.length) - Math.max(0, t));
    if (s & 1) {
      let o = i.pop(), l = ve(r.text, o.text.slice(), 0, r.length);
      if (l.length <= 32)
        i.push(new L(l, o.length + r.length));
      else {
        let h = l.length >> 1;
        i.push(new L(l.slice(0, h)), new L(l.slice(h)));
      }
    } else
      i.push(r);
  }
  replace(t, e, i) {
    if (!(i instanceof L))
      return super.replace(t, e, i);
    [t, e] = Et(this, t, e);
    let s = ve(this.text, ve(i.text, ji(this.text, 0, t)), e), r = this.length + i.length - (e - t);
    return s.length <= 32 ? new L(s, r) : et.from(L.split(s, []), r);
  }
  sliceString(t, e = this.length, i = `
`) {
    [t, e] = Et(this, t, e);
    let s = "";
    for (let r = 0, o = 0; r <= e && o < this.text.length; o++) {
      let l = this.text[o], h = r + l.length;
      r > t && o && (s += i), t < h && e > r && (s += l.slice(Math.max(0, t - r), e - r)), r = h + 1;
    }
    return s;
  }
  flatten(t) {
    for (let e of this.text)
      t.push(e);
  }
  scanIdentical() {
    return 0;
  }
  static split(t, e) {
    let i = [], s = -1;
    for (let r of t)
      i.push(r), s += r.length + 1, i.length == 32 && (e.push(new L(i, s)), i = [], s = -1);
    return s > -1 && e.push(new L(i, s)), e;
  }
}
class et extends A {
  constructor(t, e) {
    super(), this.children = t, this.length = e, this.lines = 0;
    for (let i of t)
      this.lines += i.lines;
  }
  lineInner(t, e, i, s) {
    for (let r = 0; ; r++) {
      let o = this.children[r], l = s + o.length, h = i + o.lines - 1;
      if ((e ? h : l) >= t)
        return o.lineInner(t, e, i, s);
      s = l + 1, i = h + 1;
    }
  }
  decompose(t, e, i, s) {
    for (let r = 0, o = 0; o <= e && r < this.children.length; r++) {
      let l = this.children[r], h = o + l.length;
      if (t <= h && e >= o) {
        let a = s & ((o <= t ? 1 : 0) | (h >= e ? 2 : 0));
        o >= t && h <= e && !a ? i.push(l) : l.decompose(t - o, e - o, i, a);
      }
      o = h + 1;
    }
  }
  replace(t, e, i) {
    if ([t, e] = Et(this, t, e), i.lines < this.lines)
      for (let s = 0, r = 0; s < this.children.length; s++) {
        let o = this.children[s], l = r + o.length;
        if (t >= r && e <= l) {
          let h = o.replace(t - r, e - r, i), a = this.lines - o.lines + h.lines;
          if (h.lines < a >> 4 && h.lines > a >> 6) {
            let f = this.children.slice();
            return f[s] = h, new et(f, this.length - (e - t) + i.length);
          }
          return super.replace(r, l, h);
        }
        r = l + 1;
      }
    return super.replace(t, e, i);
  }
  sliceString(t, e = this.length, i = `
`) {
    [t, e] = Et(this, t, e);
    let s = "";
    for (let r = 0, o = 0; r < this.children.length && o <= e; r++) {
      let l = this.children[r], h = o + l.length;
      o > t && r && (s += i), t < h && e > o && (s += l.sliceString(t - o, e - o, i)), o = h + 1;
    }
    return s;
  }
  flatten(t) {
    for (let e of this.children)
      e.flatten(t);
  }
  scanIdentical(t, e) {
    if (!(t instanceof et))
      return 0;
    let i = 0, [s, r, o, l] = e > 0 ? [0, 0, this.children.length, t.children.length] : [this.children.length - 1, t.children.length - 1, -1, -1];
    for (; ; s += e, r += e) {
      if (s == o || r == l)
        return i;
      let h = this.children[s], a = t.children[r];
      if (h != a)
        return i + h.scanIdentical(a, e);
      i += h.length + 1;
    }
  }
  static from(t, e = t.reduce((i, s) => i + s.length + 1, -1)) {
    let i = 0;
    for (let d of t)
      i += d.lines;
    if (i < 32) {
      let d = [];
      for (let g of t)
        g.flatten(d);
      return new L(d, e);
    }
    let s = Math.max(
      32,
      i >> 5
      /* Tree.BranchShift */
    ), r = s << 1, o = s >> 1, l = [], h = 0, a = -1, f = [];
    function c(d) {
      let g;
      if (d.lines > r && d instanceof et)
        for (let p of d.children)
          c(p);
      else d.lines > o && (h > o || !h) ? (u(), l.push(d)) : d instanceof L && h && (g = f[f.length - 1]) instanceof L && d.lines + g.lines <= 32 ? (h += d.lines, a += d.length + 1, f[f.length - 1] = new L(g.text.concat(d.text), g.length + 1 + d.length)) : (h + d.lines > s && u(), h += d.lines, a += d.length + 1, f.push(d));
    }
    function u() {
      h != 0 && (l.push(f.length == 1 ? f[0] : et.from(f, a)), a = -1, h = f.length = 0);
    }
    for (let d of t)
      c(d);
    return u(), l.length == 1 ? l[0] : new et(l, e);
  }
}
A.empty = /* @__PURE__ */ new L([""], 0);
function Un(n) {
  let t = -1;
  for (let e of n)
    t += e.length + 1;
  return t;
}
function ve(n, t, e = 0, i = 1e9) {
  for (let s = 0, r = 0, o = !0; r < n.length && s <= i; r++) {
    let l = n[r], h = s + l.length;
    h >= e && (h > i && (l = l.slice(0, i - s)), s < e && (l = l.slice(e - s)), o ? (t[t.length - 1] += l, o = !1) : t.push(l)), s = h + 1;
  }
  return t;
}
function ji(n, t, e) {
  return ve(n, [""], t, e);
}
class Yt {
  constructor(t, e = 1) {
    this.dir = e, this.done = !1, this.lineBreak = !1, this.value = "", this.nodes = [t], this.offsets = [e > 0 ? 1 : (t instanceof L ? t.text.length : t.children.length) << 1];
  }
  nextInner(t, e) {
    for (this.done = this.lineBreak = !1; ; ) {
      let i = this.nodes.length - 1, s = this.nodes[i], r = this.offsets[i], o = r >> 1, l = s instanceof L ? s.text.length : s.children.length;
      if (o == (e > 0 ? l : 0)) {
        if (i == 0)
          return this.done = !0, this.value = "", this;
        e > 0 && this.offsets[i - 1]++, this.nodes.pop(), this.offsets.pop();
      } else if ((r & 1) == (e > 0 ? 0 : 1)) {
        if (this.offsets[i] += e, t == 0)
          return this.lineBreak = !0, this.value = `
`, this;
        t--;
      } else if (s instanceof L) {
        let h = s.text[o + (e < 0 ? -1 : 0)];
        if (this.offsets[i] += e, h.length > Math.max(0, t))
          return this.value = t == 0 ? h : e > 0 ? h.slice(t) : h.slice(0, h.length - t), this;
        t -= h.length;
      } else {
        let h = s.children[o + (e < 0 ? -1 : 0)];
        t > h.length ? (t -= h.length, this.offsets[i] += e) : (e < 0 && this.offsets[i]--, this.nodes.push(h), this.offsets.push(e > 0 ? 1 : (h instanceof L ? h.text.length : h.children.length) << 1));
      }
    }
  }
  next(t = 0) {
    return t < 0 && (this.nextInner(-t, -this.dir), t = this.value.length), this.nextInner(t, this.dir);
  }
}
class Es {
  constructor(t, e, i) {
    this.value = "", this.done = !1, this.cursor = new Yt(t, e > i ? -1 : 1), this.pos = e > i ? t.length : 0, this.from = Math.min(e, i), this.to = Math.max(e, i);
  }
  nextInner(t, e) {
    if (e < 0 ? this.pos <= this.from : this.pos >= this.to)
      return this.value = "", this.done = !0, this;
    t += Math.max(0, e < 0 ? this.pos - this.to : this.from - this.pos);
    let i = e < 0 ? this.pos - this.from : this.to - this.pos;
    t > i && (t = i), i -= t;
    let { value: s } = this.cursor.next(t);
    return this.pos += (s.length + t) * e, this.value = s.length <= i ? s : e < 0 ? s.slice(s.length - i) : s.slice(0, i), this.done = !this.value, this;
  }
  next(t = 0) {
    return t < 0 ? t = Math.max(t, this.from - this.pos) : t > 0 && (t = Math.min(t, this.to - this.pos)), this.nextInner(t, this.cursor.dir);
  }
  get lineBreak() {
    return this.cursor.lineBreak && this.value != "";
  }
}
class Ls {
  constructor(t) {
    this.inner = t, this.afterBreak = !0, this.value = "", this.done = !1;
  }
  next(t = 0) {
    let { done: e, lineBreak: i, value: s } = this.inner.next(t);
    return e && this.afterBreak ? (this.value = "", this.afterBreak = !1) : e ? (this.done = !0, this.value = "") : i ? this.afterBreak ? this.value = "" : (this.afterBreak = !0, this.next()) : (this.value = s, this.afterBreak = !1), this;
  }
  get lineBreak() {
    return !1;
  }
}
typeof Symbol < "u" && (A.prototype[Symbol.iterator] = function() {
  return this.iter();
}, Yt.prototype[Symbol.iterator] = Es.prototype[Symbol.iterator] = Ls.prototype[Symbol.iterator] = function() {
  return this;
});
class Gn {
  /**
  @internal
  */
  constructor(t, e, i, s) {
    this.from = t, this.to = e, this.number = i, this.text = s;
  }
  /**
  The length of the line (not including any line break after it).
  */
  get length() {
    return this.to - this.from;
  }
}
function Et(n, t, e) {
  return t = Math.max(0, Math.min(n.length, t)), [t, Math.max(t, Math.min(n.length, e))];
}
function st(n, t, e = !0, i = !0) {
  return jn(n, t, e, i);
}
function Xn(n) {
  return n >= 56320 && n < 57344;
}
function Jn(n) {
  return n >= 55296 && n < 56320;
}
function Qn(n, t) {
  let e = n.charCodeAt(t);
  if (!Jn(e) || t + 1 == n.length)
    return e;
  let i = n.charCodeAt(t + 1);
  return Xn(i) ? (e - 55296 << 10) + (i - 56320) + 65536 : e;
}
function Zn(n) {
  return n < 65536 ? 1 : 2;
}
const _e = /\r\n?|\n/;
var G = /* @__PURE__ */ function(n) {
  return n[n.Simple = 0] = "Simple", n[n.TrackDel = 1] = "TrackDel", n[n.TrackBefore = 2] = "TrackBefore", n[n.TrackAfter = 3] = "TrackAfter", n;
}(G || (G = {}));
class ht {
  // Sections are encoded as pairs of integers. The first is the
  // length in the current document, and the second is -1 for
  // unaffected sections, and the length of the replacement content
  // otherwise. So an insertion would be (0, n>0), a deletion (n>0,
  // 0), and a replacement two positive numbers.
  /**
  @internal
  */
  constructor(t) {
    this.sections = t;
  }
  /**
  The length of the document before the change.
  */
  get length() {
    let t = 0;
    for (let e = 0; e < this.sections.length; e += 2)
      t += this.sections[e];
    return t;
  }
  /**
  The length of the document after the change.
  */
  get newLength() {
    let t = 0;
    for (let e = 0; e < this.sections.length; e += 2) {
      let i = this.sections[e + 1];
      t += i < 0 ? this.sections[e] : i;
    }
    return t;
  }
  /**
  False when there are actual changes in this set.
  */
  get empty() {
    return this.sections.length == 0 || this.sections.length == 2 && this.sections[1] < 0;
  }
  /**
  Iterate over the unchanged parts left by these changes. `posA`
  provides the position of the range in the old document, `posB`
  the new position in the changed document.
  */
  iterGaps(t) {
    for (let e = 0, i = 0, s = 0; e < this.sections.length; ) {
      let r = this.sections[e++], o = this.sections[e++];
      o < 0 ? (t(i, s, r), s += r) : s += o, i += r;
    }
  }
  /**
  Iterate over the ranges changed by these changes. (See
  [`ChangeSet.iterChanges`](https://codemirror.net/6/docs/ref/#state.ChangeSet.iterChanges) for a
  variant that also provides you with the inserted text.)
  `fromA`/`toA` provides the extent of the change in the starting
  document, `fromB`/`toB` the extent of the replacement in the
  changed document.
  
  When `individual` is true, adjacent changes (which are kept
  separate for [position mapping](https://codemirror.net/6/docs/ref/#state.ChangeDesc.mapPos)) are
  reported separately.
  */
  iterChangedRanges(t, e = !1) {
    ti(this, t, e);
  }
  /**
  Get a description of the inverted form of these changes.
  */
  get invertedDesc() {
    let t = [];
    for (let e = 0; e < this.sections.length; ) {
      let i = this.sections[e++], s = this.sections[e++];
      s < 0 ? t.push(i, s) : t.push(s, i);
    }
    return new ht(t);
  }
  /**
  Compute the combined effect of applying another set of changes
  after this one. The length of the document after this set should
  match the length before `other`.
  */
  composeDesc(t) {
    return this.empty ? t : t.empty ? this : Ps(this, t);
  }
  /**
  Map this description, which should start with the same document
  as `other`, over another set of changes, so that it can be
  applied after it. When `before` is true, map as if the changes
  in `this` happened before the ones in `other`.
  */
  mapDesc(t, e = !1) {
    return t.empty ? this : ei(this, t, e);
  }
  mapPos(t, e = -1, i = G.Simple) {
    let s = 0, r = 0;
    for (let o = 0; o < this.sections.length; ) {
      let l = this.sections[o++], h = this.sections[o++], a = s + l;
      if (h < 0) {
        if (a > t)
          return r + (t - s);
        r += l;
      } else {
        if (i != G.Simple && a >= t && (i == G.TrackDel && s < t && a > t || i == G.TrackBefore && s < t || i == G.TrackAfter && a > t))
          return null;
        if (a > t || a == t && e < 0 && !l)
          return t == s || e < 0 ? r : r + h;
        r += h;
      }
      s = a;
    }
    if (t > s)
      throw new RangeError(`Position ${t} is out of range for changeset of length ${s}`);
    return r;
  }
  /**
  Check whether these changes touch a given range. When one of the
  changes entirely covers the range, the string `"cover"` is
  returned.
  */
  touchesRange(t, e = t) {
    for (let i = 0, s = 0; i < this.sections.length && s <= e; ) {
      let r = this.sections[i++], o = this.sections[i++], l = s + r;
      if (o >= 0 && s <= e && l >= t)
        return s < t && l > e ? "cover" : !0;
      s = l;
    }
    return !1;
  }
  /**
  @internal
  */
  toString() {
    let t = "";
    for (let e = 0; e < this.sections.length; ) {
      let i = this.sections[e++], s = this.sections[e++];
      t += (t ? " " : "") + i + (s >= 0 ? ":" + s : "");
    }
    return t;
  }
  /**
  Serialize this change desc to a JSON-representable value.
  */
  toJSON() {
    return this.sections;
  }
  /**
  Create a change desc from its JSON representation (as produced
  by [`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeDesc.toJSON).
  */
  static fromJSON(t) {
    if (!Array.isArray(t) || t.length % 2 || t.some((e) => typeof e != "number"))
      throw new RangeError("Invalid JSON representation of ChangeDesc");
    return new ht(t);
  }
  /**
  @internal
  */
  static create(t) {
    return new ht(t);
  }
}
class W extends ht {
  constructor(t, e) {
    super(t), this.inserted = e;
  }
  /**
  Apply the changes to a document, returning the modified
  document.
  */
  apply(t) {
    if (this.length != t.length)
      throw new RangeError("Applying change set to a document with the wrong length");
    return ti(this, (e, i, s, r, o) => t = t.replace(s, s + (i - e), o), !1), t;
  }
  mapDesc(t, e = !1) {
    return ei(this, t, e, !0);
  }
  /**
  Given the document as it existed _before_ the changes, return a
  change set that represents the inverse of this set, which could
  be used to go from the document created by the changes back to
  the document as it existed before the changes.
  */
  invert(t) {
    let e = this.sections.slice(), i = [];
    for (let s = 0, r = 0; s < e.length; s += 2) {
      let o = e[s], l = e[s + 1];
      if (l >= 0) {
        e[s] = l, e[s + 1] = o;
        let h = s >> 1;
        for (; i.length < h; )
          i.push(A.empty);
        i.push(o ? t.slice(r, r + o) : A.empty);
      }
      r += o;
    }
    return new W(e, i);
  }
  /**
  Combine two subsequent change sets into a single set. `other`
  must start in the document produced by `this`. If `this` goes
  `docA` → `docB` and `other` represents `docB` → `docC`, the
  returned value will represent the change `docA` → `docC`.
  */
  compose(t) {
    return this.empty ? t : t.empty ? this : Ps(this, t, !0);
  }
  /**
  Given another change set starting in the same document, maps this
  change set over the other, producing a new change set that can be
  applied to the document produced by applying `other`. When
  `before` is `true`, order changes as if `this` comes before
  `other`, otherwise (the default) treat `other` as coming first.
  
  Given two changes `A` and `B`, `A.compose(B.map(A))` and
  `B.compose(A.map(B, true))` will produce the same document. This
  provides a basic form of [operational
  transformation](https://en.wikipedia.org/wiki/Operational_transformation),
  and can be used for collaborative editing.
  */
  map(t, e = !1) {
    return t.empty ? this : ei(this, t, e, !0);
  }
  /**
  Iterate over the changed ranges in the document, calling `f` for
  each, with the range in the original document (`fromA`-`toA`)
  and the range that replaces it in the new document
  (`fromB`-`toB`).
  
  When `individual` is true, adjacent changes are reported
  separately.
  */
  iterChanges(t, e = !1) {
    ti(this, t, e);
  }
  /**
  Get a [change description](https://codemirror.net/6/docs/ref/#state.ChangeDesc) for this change
  set.
  */
  get desc() {
    return ht.create(this.sections);
  }
  /**
  @internal
  */
  filter(t) {
    let e = [], i = [], s = [], r = new _t(this);
    t: for (let o = 0, l = 0; ; ) {
      let h = o == t.length ? 1e9 : t[o++];
      for (; l < h || l == h && r.len == 0; ) {
        if (r.done)
          break t;
        let f = Math.min(r.len, h - l);
        z(s, f, -1);
        let c = r.ins == -1 ? -1 : r.off == 0 ? r.ins : 0;
        z(e, f, c), c > 0 && dt(i, e, r.text), r.forward(f), l += f;
      }
      let a = t[o++];
      for (; l < a; ) {
        if (r.done)
          break t;
        let f = Math.min(r.len, a - l);
        z(e, f, -1), z(s, f, r.ins == -1 ? -1 : r.off == 0 ? r.ins : 0), r.forward(f), l += f;
      }
    }
    return {
      changes: new W(e, i),
      filtered: ht.create(s)
    };
  }
  /**
  Serialize this change set to a JSON-representable value.
  */
  toJSON() {
    let t = [];
    for (let e = 0; e < this.sections.length; e += 2) {
      let i = this.sections[e], s = this.sections[e + 1];
      s < 0 ? t.push(i) : s == 0 ? t.push([i]) : t.push([i].concat(this.inserted[e >> 1].toJSON()));
    }
    return t;
  }
  /**
  Create a change set for the given changes, for a document of the
  given length, using `lineSep` as line separator.
  */
  static of(t, e, i) {
    let s = [], r = [], o = 0, l = null;
    function h(f = !1) {
      if (!f && !s.length)
        return;
      o < e && z(s, e - o, -1);
      let c = new W(s, r);
      l = l ? l.compose(c.map(l)) : c, s = [], r = [], o = 0;
    }
    function a(f) {
      if (Array.isArray(f))
        for (let c of f)
          a(c);
      else if (f instanceof W) {
        if (f.length != e)
          throw new RangeError(`Mismatched change set length (got ${f.length}, expected ${e})`);
        h(), l = l ? l.compose(f.map(l)) : f;
      } else {
        let { from: c, to: u = c, insert: d } = f;
        if (c > u || c < 0 || u > e)
          throw new RangeError(`Invalid change range ${c} to ${u} (in doc of length ${e})`);
        let g = d ? typeof d == "string" ? A.of(d.split(i || _e)) : d : A.empty, p = g.length;
        if (c == u && p == 0)
          return;
        c < o && h(), c > o && z(s, c - o, -1), z(s, u - c, p), dt(r, s, g), o = u;
      }
    }
    return a(t), h(!l), l;
  }
  /**
  Create an empty changeset of the given length.
  */
  static empty(t) {
    return new W(t ? [t, -1] : [], []);
  }
  /**
  Create a changeset from its JSON representation (as produced by
  [`toJSON`](https://codemirror.net/6/docs/ref/#state.ChangeSet.toJSON).
  */
  static fromJSON(t) {
    if (!Array.isArray(t))
      throw new RangeError("Invalid JSON representation of ChangeSet");
    let e = [], i = [];
    for (let s = 0; s < t.length; s++) {
      let r = t[s];
      if (typeof r == "number")
        e.push(r, -1);
      else {
        if (!Array.isArray(r) || typeof r[0] != "number" || r.some((o, l) => l && typeof o != "string"))
          throw new RangeError("Invalid JSON representation of ChangeSet");
        if (r.length == 1)
          e.push(r[0], 0);
        else {
          for (; i.length < s; )
            i.push(A.empty);
          i[s] = A.of(r.slice(1)), e.push(r[0], i[s].length);
        }
      }
    }
    return new W(e, i);
  }
  /**
  @internal
  */
  static createSet(t, e) {
    return new W(t, e);
  }
}
function z(n, t, e, i = !1) {
  if (t == 0 && e <= 0)
    return;
  let s = n.length - 2;
  s >= 0 && e <= 0 && e == n[s + 1] ? n[s] += t : s >= 0 && t == 0 && n[s] == 0 ? n[s + 1] += e : i ? (n[s] += t, n[s + 1] += e) : n.push(t, e);
}
function dt(n, t, e) {
  if (e.length == 0)
    return;
  let i = t.length - 2 >> 1;
  if (i < n.length)
    n[n.length - 1] = n[n.length - 1].append(e);
  else {
    for (; n.length < i; )
      n.push(A.empty);
    n.push(e);
  }
}
function ti(n, t, e) {
  let i = n.inserted;
  for (let s = 0, r = 0, o = 0; o < n.sections.length; ) {
    let l = n.sections[o++], h = n.sections[o++];
    if (h < 0)
      s += l, r += l;
    else {
      let a = s, f = r, c = A.empty;
      for (; a += l, f += h, h && i && (c = c.append(i[o - 2 >> 1])), !(e || o == n.sections.length || n.sections[o + 1] < 0); )
        l = n.sections[o++], h = n.sections[o++];
      t(s, a, r, f, c), s = a, r = f;
    }
  }
}
function ei(n, t, e, i = !1) {
  let s = [], r = i ? [] : null, o = new _t(n), l = new _t(t);
  for (let h = -1; ; ) {
    if (o.done && l.len || l.done && o.len)
      throw new Error("Mismatched change set lengths");
    if (o.ins == -1 && l.ins == -1) {
      let a = Math.min(o.len, l.len);
      z(s, a, -1), o.forward(a), l.forward(a);
    } else if (l.ins >= 0 && (o.ins < 0 || h == o.i || o.off == 0 && (l.len < o.len || l.len == o.len && !e))) {
      let a = l.len;
      for (z(s, l.ins, -1); a; ) {
        let f = Math.min(o.len, a);
        o.ins >= 0 && h < o.i && o.len <= f && (z(s, 0, o.ins), r && dt(r, s, o.text), h = o.i), o.forward(f), a -= f;
      }
      l.next();
    } else if (o.ins >= 0) {
      let a = 0, f = o.len;
      for (; f; )
        if (l.ins == -1) {
          let c = Math.min(f, l.len);
          a += c, f -= c, l.forward(c);
        } else if (l.ins == 0 && l.len < f)
          f -= l.len, l.next();
        else
          break;
      z(s, a, h < o.i ? o.ins : 0), r && h < o.i && dt(r, s, o.text), h = o.i, o.forward(o.len - f);
    } else {
      if (o.done && l.done)
        return r ? W.createSet(s, r) : ht.create(s);
      throw new Error("Mismatched change set lengths");
    }
  }
}
function Ps(n, t, e = !1) {
  let i = [], s = e ? [] : null, r = new _t(n), o = new _t(t);
  for (let l = !1; ; ) {
    if (r.done && o.done)
      return s ? W.createSet(i, s) : ht.create(i);
    if (r.ins == 0)
      z(i, r.len, 0, l), r.next();
    else if (o.len == 0 && !o.done)
      z(i, 0, o.ins, l), s && dt(s, i, o.text), o.next();
    else {
      if (r.done || o.done)
        throw new Error("Mismatched change set lengths");
      {
        let h = Math.min(r.len2, o.len), a = i.length;
        if (r.ins == -1) {
          let f = o.ins == -1 ? -1 : o.off ? 0 : o.ins;
          z(i, h, f, l), s && f && dt(s, i, o.text);
        } else o.ins == -1 ? (z(i, r.off ? 0 : r.len, h, l), s && dt(s, i, r.textBit(h))) : (z(i, r.off ? 0 : r.len, o.off ? 0 : o.ins, l), s && !o.off && dt(s, i, o.text));
        l = (r.ins > h || o.ins >= 0 && o.len > h) && (l || i.length > a), r.forward2(h), o.forward(h);
      }
    }
  }
}
class _t {
  constructor(t) {
    this.set = t, this.i = 0, this.next();
  }
  next() {
    let { sections: t } = this.set;
    this.i < t.length ? (this.len = t[this.i++], this.ins = t[this.i++]) : (this.len = 0, this.ins = -2), this.off = 0;
  }
  get done() {
    return this.ins == -2;
  }
  get len2() {
    return this.ins < 0 ? this.len : this.ins;
  }
  get text() {
    let { inserted: t } = this.set, e = this.i - 2 >> 1;
    return e >= t.length ? A.empty : t[e];
  }
  textBit(t) {
    let { inserted: e } = this.set, i = this.i - 2 >> 1;
    return i >= e.length && !t ? A.empty : e[i].slice(this.off, t == null ? void 0 : this.off + t);
  }
  forward(t) {
    t == this.len ? this.next() : (this.len -= t, this.off += t);
  }
  forward2(t) {
    this.ins == -1 ? this.forward(t) : t == this.ins ? this.next() : (this.ins -= t, this.off += t);
  }
}
class ct {
  constructor(t, e, i, s) {
    this.from = t, this.to = e, this.flags = i, this.goalColumn = s;
  }
  /**
  The anchor of the range—the side that doesn't move when you
  extend it.
  */
  get anchor() {
    return this.flags & 32 ? this.to : this.from;
  }
  /**
  The head of the range, which is moved when the range is
  [extended](https://codemirror.net/6/docs/ref/#state.SelectionRange.extend).
  */
  get head() {
    return this.flags & 32 ? this.from : this.to;
  }
  /**
  True when `anchor` and `head` are at the same position.
  */
  get empty() {
    return this.from == this.to;
  }
  /**
  If this is a cursor that is explicitly associated with the
  character on one of its sides, this returns the side. -1 means
  the character before its position, 1 the character after, and 0
  means no association.
  */
  get assoc() {
    return this.flags & 8 ? -1 : this.flags & 16 ? 1 : 0;
  }
  /**
  A flag that, when set, makes some selection-extending commands
  treat the range's head and anchor as exchangeable, so that for
  example Shift-ArrowUp will make the lower side of the selection
  the anchor, even if that was the head before. Used to implement
  MacOS-style undirectional selections.
  */
  get undirectional() {
    return (this.flags & 64) > 0;
  }
  /**
  The bidirectional text level associated with this cursor, if
  any.
  */
  get bidiLevel() {
    let t = this.flags & 7;
    return t == 7 ? null : t;
  }
  /**
  Map this range through a change, producing a valid range in the
  updated document.
  */
  map(t, e = -1) {
    let i, s;
    return this.empty ? i = s = t.mapPos(this.from, e) : (i = t.mapPos(this.from, 1), s = t.mapPos(this.to, -1)), i == this.from && s == this.to ? this : new ct(i, s, this.flags, this.goalColumn);
  }
  /**
  Extend this range to cover at least `from` to `to`.
  */
  extend(t, e = t, i = 0) {
    if (t <= this.anchor && e >= this.anchor)
      return y.range(t, e, void 0, void 0, i);
    let s = Math.abs(t - this.anchor) > Math.abs(e - this.anchor) ? t : e;
    return y.range(this.anchor, s, void 0, void 0, i);
  }
  /**
  Compare this range to another range.
  */
  eq(t, e = !1) {
    return this.anchor == t.anchor && this.head == t.head && this.goalColumn == t.goalColumn && (!e || !this.empty || this.assoc == t.assoc);
  }
  /**
  Return a JSON-serializable object representing the range.
  */
  toJSON() {
    return { anchor: this.anchor, head: this.head };
  }
  /**
  Convert a JSON representation of a range to a `SelectionRange`
  instance.
  */
  static fromJSON(t) {
    if (!t || typeof t.anchor != "number" || typeof t.head != "number")
      throw new RangeError("Invalid JSON representation for SelectionRange");
    return y.range(t.anchor, t.head);
  }
  /**
  @internal
  */
  static create(t, e, i, s) {
    return new ct(t, e, i, s);
  }
}
class y {
  constructor(t, e) {
    this.ranges = t, this.mainIndex = e;
  }
  /**
  Map a selection through a change. Used to adjust the selection
  position for changes.
  */
  map(t, e = -1) {
    return t.empty ? this : y.create(this.ranges.map((i) => i.map(t, e)), this.mainIndex);
  }
  /**
  Compare this selection to another selection. By default, ranges
  are compared only by position. When `includeAssoc` is true,
  cursor ranges must also have the same
  [`assoc`](https://codemirror.net/6/docs/ref/#state.SelectionRange.assoc) value.
  */
  eq(t, e = !1) {
    if (this.ranges.length != t.ranges.length || this.mainIndex != t.mainIndex)
      return !1;
    for (let i = 0; i < this.ranges.length; i++)
      if (!this.ranges[i].eq(t.ranges[i], e))
        return !1;
    return !0;
  }
  /**
  Get the primary selection range. Usually, you should make sure
  your code applies to _all_ ranges, by using methods like
  [`changeByRange`](https://codemirror.net/6/docs/ref/#state.EditorState.changeByRange).
  */
  get main() {
    return this.ranges[this.mainIndex];
  }
  /**
  Make sure the selection only has one range. Returns a selection
  holding only the main range from this selection.
  */
  asSingle() {
    return this.ranges.length == 1 ? this : new y([this.main], 0);
  }
  /**
  Extend this selection with an extra range.
  */
  addRange(t, e = !0) {
    return y.create([t].concat(this.ranges), e ? 0 : this.mainIndex + 1);
  }
  /**
  Replace a given range with another range, and then normalize the
  selection to merge and sort ranges if necessary.
  */
  replaceRange(t, e = this.mainIndex) {
    let i = this.ranges.slice();
    return i[e] = t, y.create(i, this.mainIndex);
  }
  /**
  Convert this selection to an object that can be serialized to
  JSON.
  */
  toJSON() {
    return { ranges: this.ranges.map((t) => t.toJSON()), main: this.mainIndex };
  }
  /**
  Create a selection from a JSON representation.
  */
  static fromJSON(t) {
    if (!t || !Array.isArray(t.ranges) || typeof t.main != "number" || t.main >= t.ranges.length)
      throw new RangeError("Invalid JSON representation for EditorSelection");
    return new y(t.ranges.map((e) => ct.fromJSON(e)), t.main);
  }
  /**
  Create a selection holding a single range.
  */
  static single(t, e = t) {
    return new y([y.range(t, e)], 0);
  }
  /**
  Sort and merge the given set of ranges, creating a valid
  selection.
  */
  static create(t, e = 0) {
    if (t.length == 0)
      throw new RangeError("A selection needs at least one range");
    for (let i = 0, s = 0; s < t.length; s++) {
      let r = t[s];
      if (r.empty ? r.from <= i : r.from < i)
        return y.normalized(t.slice(), e);
      i = r.to;
    }
    return new y(t, e);
  }
  /**
  Create a cursor selection range at the given position. You can
  safely ignore the optional arguments in most situations.
  */
  static cursor(t, e = 0, i, s) {
    return ct.create(t, t, (e == 0 ? 0 : e < 0 ? 8 : 16) | (i == null ? 7 : Math.min(6, i)), s);
  }
  /**
  Create a selection range.
  */
  static range(t, e, i, s, r) {
    let o = s == null ? 7 : Math.min(6, s);
    return !r && t != e && (r = e < t ? 1 : -1), r && (o |= r < 0 ? 8 : 16), e < t ? ct.create(e, t, o | 32, i) : ct.create(t, e, o, i);
  }
  /**
  Create an [undirectional](https://codemirror.net/6/docs/ref/#state.SelectionRange.undirectional)
  selection range.
  */
  static undirectionalRange(t, e) {
    return ct.create(t, e, 64, void 0);
  }
  /**
  @internal
  */
  static normalized(t, e = 0) {
    let i = t[e];
    t.sort((s, r) => s.from - r.from), e = t.indexOf(i);
    for (let s = 1; s < t.length; s++) {
      let r = t[s], o = t[s - 1];
      if (r.empty ? r.from <= o.to : r.from < o.to) {
        let l = o.from, h = Math.max(r.to, o.to);
        s <= e && e--, t.splice(--s, 2, r.anchor > r.head ? y.range(h, l) : y.range(l, h));
      }
    }
    return new y(t, e);
  }
}
function Is(n, t) {
  for (let e of n.ranges)
    if (e.to > t)
      throw new RangeError("Selection points outside of document");
}
let Di = 0;
class v {
  constructor(t, e, i, s, r) {
    this.combine = t, this.compareInput = e, this.compare = i, this.isStatic = s, this.id = Di++, this.default = t([]), this.extensions = typeof r == "function" ? r(this) : r;
  }
  /**
  Returns a facet reader for this facet, which can be used to
  [read](https://codemirror.net/6/docs/ref/#state.EditorState.facet) it but not to define values for it.
  */
  get reader() {
    return this;
  }
  /**
  Define a new facet.
  */
  static define(t = {}) {
    return new v(t.combine || ((e) => e), t.compareInput || ((e, i) => e === i), t.compare || (t.combine ? (e, i) => e === i : Bi), !!t.static, t.enables);
  }
  /**
  Returns an extension that adds the given value to this facet.
  */
  of(t) {
    return new ke([], this, 0, t);
  }
  /**
  Create an extension that computes a value for the facet from a
  state. You must take care to declare the parts of the state that
  this value depends on, since your function is only called again
  for a new state when one of those parts changed.
  
  In cases where your value depends only on a single field, you'll
  want to use the [`from`](https://codemirror.net/6/docs/ref/#state.Facet.from) method instead.
  */
  compute(t, e) {
    if (this.isStatic)
      throw new Error("Can't compute a static facet");
    return new ke(t, this, 1, e);
  }
  /**
  Create an extension that computes zero or more values for this
  facet from a state.
  */
  computeN(t, e) {
    if (this.isStatic)
      throw new Error("Can't compute a static facet");
    return new ke(t, this, 2, e);
  }
  from(t, e) {
    return e || (e = (i) => i), this.compute([t], (i) => e(i.field(t)));
  }
}
function Bi(n, t) {
  return n == t || n.length == t.length && n.every((e, i) => e === t[i]);
}
class ke {
  constructor(t, e, i, s) {
    this.dependencies = t, this.facet = e, this.type = i, this.value = s, this.id = Di++;
  }
  dynamicSlot(t) {
    var e;
    let i = this.value, s = this.facet.compareInput, r = this.id, o = t[r] >> 1, l = this.type == 2, h = !1, a = !1, f = [];
    for (let c of this.dependencies)
      c == "doc" ? h = !0 : c == "selection" ? a = !0 : ((e = t[c.id]) !== null && e !== void 0 ? e : 1) & 1 || f.push(t[c.id]);
    return {
      create(c) {
        return c.values[o] = i(c), 1;
      },
      update(c, u) {
        if (h && u.docChanged || a && (u.docChanged || u.selection) || ii(c, f)) {
          let d = i(c);
          if (l ? !Yi(d, c.values[o], s) : !s(d, c.values[o]))
            return c.values[o] = d, 1;
        }
        return 0;
      },
      reconfigure: (c, u) => {
        let d, g = u.config.address[r];
        if (g != null) {
          let p = Me(u, g);
          if (this.dependencies.every((m) => m instanceof v ? u.facet(m) === c.facet(m) : m instanceof Ct ? u.field(m, !1) == c.field(m, !1) : !0) || (l ? Yi(d = i(c), p, s) : s(d = i(c), p)))
            return c.values[o] = p, 0;
        } else
          d = i(c);
        return c.values[o] = d, 1;
      }
    };
  }
  get extension() {
    return this;
  }
}
function Yi(n, t, e) {
  if (n.length != t.length)
    return !1;
  for (let i = 0; i < n.length; i++)
    if (!e(n[i], t[i]))
      return !1;
  return !0;
}
function ii(n, t) {
  let e = !1;
  for (let i of t)
    Ut(n, i) & 1 && (e = !0);
  return e;
}
function _n(n, t, e) {
  let i = e.map((h) => n[h.id]), s = e.map((h) => h.type), r = i.filter((h) => !(h & 1)), o = n[t.id] >> 1;
  function l(h) {
    let a = [];
    for (let f = 0; f < i.length; f++) {
      let c = Me(h, i[f]);
      if (s[f] == 2)
        for (let u of c)
          a.push(u);
      else
        a.push(c);
    }
    return t.combine(a);
  }
  return {
    create(h) {
      for (let a of i)
        Ut(h, a);
      return h.values[o] = l(h), 1;
    },
    update(h, a) {
      if (!ii(h, r))
        return 0;
      let f = l(h);
      return t.compare(f, h.values[o]) ? 0 : (h.values[o] = f, 1);
    },
    reconfigure(h, a) {
      let f = ii(h, i), c = a.config.facets[t.id], u = a.facet(t);
      if (c && !f && Bi(e, c))
        return h.values[o] = u, 0;
      let d = l(h);
      return t.compare(d, u) ? (h.values[o] = u, 0) : (h.values[o] = d, 1);
    }
  };
}
const ce = /* @__PURE__ */ v.define({ static: !0 });
class Ct {
  constructor(t, e, i, s, r) {
    this.id = t, this.createF = e, this.updateF = i, this.compareF = s, this.spec = r, this.provides = void 0;
  }
  /**
  Define a state field.
  */
  static define(t) {
    let e = new Ct(Di++, t.create, t.update, t.compare || ((i, s) => i === s), t);
    return t.provide && (e.provides = t.provide(e)), e;
  }
  create(t) {
    let e = t.facet(ce).find((i) => i.field == this);
    return ((e == null ? void 0 : e.create) || this.createF)(t);
  }
  /**
  @internal
  */
  slot(t) {
    let e = t[this.id] >> 1;
    return {
      create: (i) => (i.values[e] = this.create(i), 1),
      update: (i, s) => {
        let r = i.values[e], o = this.updateF(r, s);
        return this.compareF(r, o) ? 0 : (i.values[e] = o, 1);
      },
      reconfigure: (i, s) => {
        let r = i.facet(ce), o = s.facet(ce), l;
        return (l = r.find((h) => h.field == this)) && l != o.find((h) => h.field == this) ? (i.values[e] = l.create(i), 1) : s.config.address[this.id] != null ? (i.values[e] = s.field(this), 0) : (i.values[e] = this.create(i), 1);
      }
    };
  }
  /**
  Returns an extension that enables this field and overrides the
  way it is initialized. Can be useful when you need to provide a
  non-default starting value for the field.
  */
  init(t) {
    return [this, ce.of({ field: this, create: t })];
  }
  /**
  State field instances can be used as
  [`Extension`](https://codemirror.net/6/docs/ref/#state.Extension) values to enable the field in a
  given state.
  */
  get extension() {
    return this;
  }
}
const bt = { lowest: 4, low: 3, default: 2, high: 1, highest: 0 };
function zt(n) {
  return (t) => new Ns(t, n);
}
const Ws = {
  /**
  The highest precedence level, for extensions that should end up
  near the start of the precedence ordering.
  */
  highest: /* @__PURE__ */ zt(bt.highest),
  /**
  A higher-than-default precedence, for extensions that should
  come before those with default precedence.
  */
  high: /* @__PURE__ */ zt(bt.high),
  /**
  The default precedence, which is also used for extensions
  without an explicit precedence.
  */
  default: /* @__PURE__ */ zt(bt.default),
  /**
  A lower-than-default precedence.
  */
  low: /* @__PURE__ */ zt(bt.low),
  /**
  The lowest precedence level. Meant for things that should end up
  near the end of the extension order.
  */
  lowest: /* @__PURE__ */ zt(bt.lowest)
};
class Ns {
  constructor(t, e) {
    this.inner = t, this.prec = e;
  }
  get extension() {
    return this;
  }
}
class Ie {
  /**
  Create an instance of this compartment to add to your [state
  configuration](https://codemirror.net/6/docs/ref/#state.EditorStateConfig.extensions).
  */
  of(t) {
    return new si(this, t);
  }
  /**
  Create an [effect](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) that
  reconfigures this compartment.
  */
  reconfigure(t) {
    return Ie.reconfigure.of({ compartment: this, extension: t });
  }
  /**
  Get the current content of the compartment in the state, or
  `undefined` if it isn't present.
  */
  get(t) {
    return t.config.compartments.get(this);
  }
}
class si {
  constructor(t, e) {
    this.compartment = t, this.inner = e;
  }
  get extension() {
    return this;
  }
}
class Ae {
  constructor(t, e, i, s, r, o) {
    for (this.base = t, this.compartments = e, this.dynamicSlots = i, this.address = s, this.staticValues = r, this.facets = o, this.statusTemplate = []; this.statusTemplate.length < i.length; )
      this.statusTemplate.push(
        0
        /* SlotStatus.Unresolved */
      );
  }
  staticFacet(t) {
    let e = this.address[t.id];
    return e == null ? t.default : this.staticValues[e >> 1];
  }
  static resolve(t, e, i) {
    let s = [], r = /* @__PURE__ */ Object.create(null), o = /* @__PURE__ */ new Map();
    for (let u of tr(t, e, o))
      u instanceof Ct ? s.push(u) : (r[u.facet.id] || (r[u.facet.id] = [])).push(u);
    let l = /* @__PURE__ */ Object.create(null), h = [], a = [];
    for (let u of s)
      l[u.id] = a.length << 1, a.push((d) => u.slot(d));
    let f = i == null ? void 0 : i.config.facets;
    for (let u in r) {
      let d = r[u], g = d[0].facet, p = f && f[u] || [];
      if (d.every(
        (m) => m.type == 0
        /* Provider.Static */
      ))
        if (l[g.id] = h.length << 1 | 1, Bi(p, d))
          h.push(i.facet(g));
        else {
          let m = g.combine(d.map((w) => w.value));
          h.push(i && g.compare(m, i.facet(g)) ? i.facet(g) : m);
        }
      else {
        for (let m of d)
          m.type == 0 ? (l[m.id] = h.length << 1 | 1, h.push(m.value)) : (l[m.id] = a.length << 1, a.push((w) => m.dynamicSlot(w)));
        l[g.id] = a.length << 1, a.push((m) => _n(m, g, d));
      }
    }
    let c = a.map((u) => u(l));
    return new Ae(t, o, c, l, h, r);
  }
}
function tr(n, t, e) {
  let i = [[], [], [], [], []], s = /* @__PURE__ */ new Map();
  function r(o, l) {
    let h = s.get(o);
    if (h != null) {
      if (h <= l)
        return;
      let a = i[h].indexOf(o);
      a > -1 && i[h].splice(a, 1), o instanceof si && e.delete(o.compartment);
    }
    if (s.set(o, l), Array.isArray(o))
      for (let a of o)
        r(a, l);
    else if (o instanceof si) {
      if (e.has(o.compartment))
        throw new RangeError("Duplicate use of compartment in extensions");
      let a = t.get(o.compartment) || o.inner;
      e.set(o.compartment, a), r(a, l);
    } else if (o instanceof Ns)
      r(o.inner, o.prec);
    else if (o instanceof Ct)
      i[l].push(o), o.provides && r(o.provides, l);
    else if (o instanceof ke)
      i[l].push(o), o.facet.extensions && r(o.facet.extensions, bt.default);
    else {
      let a = o.extension;
      if (!a)
        throw new Error(`Unrecognized extension value in extension set (${o}).`);
      if (a == o)
        throw new Error(`Unrecognized extension value in extension set (${o}). This sometimes happens because multiple instances of @codemirror/state are loaded, breaking instanceof checks.`);
      r(a, l);
    }
  }
  return r(n, bt.default), i.reduce((o, l) => o.concat(l));
}
function Ut(n, t) {
  if (t & 1)
    return 2;
  let e = t >> 1, i = n.status[e];
  if (i == 4)
    throw new Error("Cyclic dependency between fields and/or facets");
  if (i & 2)
    return i;
  n.status[e] = 4;
  let s = n.computeSlot(n, n.config.dynamicSlots[e]);
  return n.status[e] = 2 | s;
}
function Me(n, t) {
  return t & 1 ? n.config.staticValues[t >> 1] : n.values[t >> 1];
}
const Hs = /* @__PURE__ */ v.define(), ni = /* @__PURE__ */ v.define({
  combine: (n) => n.some((t) => t),
  static: !0
}), Fs = /* @__PURE__ */ v.define({
  combine: (n) => n.length ? n[0] : void 0,
  static: !0
}), Vs = /* @__PURE__ */ v.define(), zs = /* @__PURE__ */ v.define(), Ks = /* @__PURE__ */ v.define(), qs = /* @__PURE__ */ v.define({
  combine: (n) => n.length ? n[0] : !1
});
class Vt {
  /**
  @internal
  */
  constructor(t, e) {
    this.type = t, this.value = e;
  }
  /**
  Define a new type of annotation.
  */
  static define() {
    return new er();
  }
}
class er {
  /**
  Create an instance of this annotation.
  */
  of(t) {
    return new Vt(this, t);
  }
}
class ir {
  /**
  @internal
  */
  constructor(t) {
    this.map = t;
  }
  /**
  Create a [state effect](https://codemirror.net/6/docs/ref/#state.StateEffect) instance of this
  type.
  */
  of(t) {
    return new I(this, t);
  }
}
class I {
  /**
  @internal
  */
  constructor(t, e) {
    this.type = t, this.value = e;
  }
  /**
  Map this effect through a position mapping. Will return
  `undefined` when that ends up deleting the effect.
  */
  map(t) {
    let e = this.type.map(this.value, t);
    return e === void 0 ? void 0 : e == this.value ? this : new I(this.type, e);
  }
  /**
  Tells you whether this effect object is of a given
  [type](https://codemirror.net/6/docs/ref/#state.StateEffectType).
  */
  is(t) {
    return this.type == t;
  }
  /**
  Define a new effect type. The type parameter indicates the type
  of values that his effect holds. It should be a type that
  doesn't include `undefined`, since that is used in
  [mapping](https://codemirror.net/6/docs/ref/#state.StateEffect.map) to indicate that an effect is
  removed.
  */
  static define(t = {}) {
    return new ir(t.map || ((e) => e));
  }
  /**
  Map an array of effects through a change set.
  */
  static mapEffects(t, e) {
    if (!t.length)
      return t;
    let i = [];
    for (let s of t) {
      let r = s.map(e);
      r && i.push(r);
    }
    return i;
  }
}
I.reconfigure = /* @__PURE__ */ I.define();
I.appendConfig = /* @__PURE__ */ I.define();
class K {
  constructor(t, e, i, s, r, o) {
    this.startState = t, this.changes = e, this.selection = i, this.effects = s, this.annotations = r, this.scrollIntoView = o, this._doc = null, this._state = null, i && Is(i, e.newLength), r.some((l) => l.type == K.time) || (this.annotations = r.concat(K.time.of(Date.now())));
  }
  /**
  @internal
  */
  static create(t, e, i, s, r, o) {
    return new K(t, e, i, s, r, o);
  }
  /**
  The new document produced by the transaction. Contrary to
  [`.state`](https://codemirror.net/6/docs/ref/#state.Transaction.state)`.doc`, accessing this won't
  force the entire new state to be computed right away, so it is
  recommended that [transaction
  filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) use this getter
  when they need to look at the new document.
  */
  get newDoc() {
    return this._doc || (this._doc = this.changes.apply(this.startState.doc));
  }
  /**
  The new selection produced by the transaction. If
  [`this.selection`](https://codemirror.net/6/docs/ref/#state.Transaction.selection) is undefined,
  this will [map](https://codemirror.net/6/docs/ref/#state.EditorSelection.map) the start state's
  current selection through the changes made by the transaction.
  */
  get newSelection() {
    return this.selection || this.startState.selection.map(this.changes);
  }
  /**
  The new state created by the transaction. Computed on demand
  (but retained for subsequent access), so it is recommended not to
  access it in [transaction
  filters](https://codemirror.net/6/docs/ref/#state.EditorState^transactionFilter) when possible.
  */
  get state() {
    return this._state || this.startState.applyTransaction(this), this._state;
  }
  /**
  Get the value of the given annotation type, if any.
  */
  annotation(t) {
    for (let e of this.annotations)
      if (e.type == t)
        return e.value;
  }
  /**
  Indicates whether the transaction changed the document.
  */
  get docChanged() {
    return !this.changes.empty;
  }
  /**
  Indicates whether this transaction reconfigures the state
  (through a [configuration compartment](https://codemirror.net/6/docs/ref/#state.Compartment) or
  with a top-level configuration
  [effect](https://codemirror.net/6/docs/ref/#state.StateEffect^reconfigure).
  */
  get reconfigured() {
    return this.startState.config != this.state.config;
  }
  /**
  Returns true if the transaction has a [user
  event](https://codemirror.net/6/docs/ref/#state.Transaction^userEvent) annotation that is equal to
  or more specific than `event`. For example, if the transaction
  has `"select.pointer"` as user event, `"select"` and
  `"select.pointer"` will match it.
  */
  isUserEvent(t) {
    let e = this.annotation(K.userEvent);
    return !!(e && (e == t || e.length > t.length && e.slice(0, t.length) == t && e[t.length] == "."));
  }
}
K.time = /* @__PURE__ */ Vt.define();
K.userEvent = /* @__PURE__ */ Vt.define();
K.addToHistory = /* @__PURE__ */ Vt.define();
K.remote = /* @__PURE__ */ Vt.define();
function sr(n, t) {
  let e = [];
  for (let i = 0, s = 0; ; ) {
    let r, o;
    if (i < n.length && (s == t.length || t[s] >= n[i]))
      r = n[i++], o = n[i++];
    else if (s < t.length)
      r = t[s++], o = t[s++];
    else
      return e;
    !e.length || e[e.length - 1] < r ? e.push(r, o) : e[e.length - 1] < o && (e[e.length - 1] = o);
  }
}
function $s(n, t, e) {
  var i;
  let s, r, o;
  return e ? (s = t.changes, r = W.empty(t.changes.length), o = n.changes.compose(t.changes)) : (s = t.changes.map(n.changes), r = n.changes.mapDesc(t.changes, !0), o = n.changes.compose(s)), {
    changes: o,
    selection: t.selection ? t.selection.map(r) : (i = n.selection) === null || i === void 0 ? void 0 : i.map(s),
    effects: I.mapEffects(n.effects, s).concat(I.mapEffects(t.effects, r)),
    annotations: n.annotations.length ? n.annotations.concat(t.annotations) : t.annotations,
    scrollIntoView: n.scrollIntoView || t.scrollIntoView
  };
}
function ri(n, t, e) {
  let i = t.selection, s = Tt(t.annotations);
  return t.userEvent && (s = s.concat(K.userEvent.of(t.userEvent))), {
    changes: t.changes instanceof W ? t.changes : W.of(t.changes || [], e, n.facet(Fs)),
    selection: i && (i instanceof y ? i : y.single(i.anchor, i.head)),
    effects: Tt(t.effects),
    annotations: s,
    scrollIntoView: !!t.scrollIntoView
  };
}
function js(n, t, e) {
  let i = ri(n, t.length ? t[0] : {}, n.doc.length);
  t.length && t[0].filter === !1 && (e = !1);
  for (let r = 1; r < t.length; r++) {
    t[r].filter === !1 && (e = !1);
    let o = !!t[r].sequential;
    i = $s(i, ri(n, t[r], o ? i.changes.newLength : n.doc.length), o);
  }
  let s = K.create(n, i.changes, i.selection, i.effects, i.annotations, i.scrollIntoView);
  return rr(e ? nr(s) : s);
}
function nr(n) {
  let t = n.startState, e = !0;
  for (let s of t.facet(Vs)) {
    let r = s(n);
    if (r === !1) {
      e = !1;
      break;
    }
    Array.isArray(r) && (e = e === !0 ? r : sr(e, r));
  }
  if (e !== !0) {
    let s, r;
    if (e === !1)
      r = n.changes.invertedDesc, s = W.empty(t.doc.length);
    else {
      let o = n.changes.filter(e);
      s = o.changes, r = o.filtered.mapDesc(o.changes).invertedDesc;
    }
    n = K.create(t, s, n.selection && n.selection.map(r), I.mapEffects(n.effects, r), n.annotations, n.scrollIntoView);
  }
  let i = t.facet(zs);
  for (let s = i.length - 1; s >= 0; s--) {
    let r = i[s](n);
    r instanceof K ? n = r : Array.isArray(r) && r.length == 1 && r[0] instanceof K ? n = r[0] : n = js(t, Tt(r), !1);
  }
  return n;
}
function rr(n) {
  let t = n.startState, e = t.facet(Ks), i = n;
  for (let s = e.length - 1; s >= 0; s--) {
    let r = e[s](n);
    r && Object.keys(r).length && (i = $s(i, ri(t, r, n.changes.newLength), !0));
  }
  return i == n ? n : K.create(t, n.changes, n.selection, i.effects, i.annotations, i.scrollIntoView);
}
const or = [];
function Tt(n) {
  return n == null ? or : Array.isArray(n) ? n : [n];
}
var ot = /* @__PURE__ */ function(n) {
  return n[n.Word = 0] = "Word", n[n.Space = 1] = "Space", n[n.Other = 2] = "Other", n;
}(ot || (ot = {}));
const lr = /[\u00df\u0587\u0590-\u05f4\u0600-\u06ff\u3040-\u309f\u30a0-\u30ff\u3400-\u4db5\u4e00-\u9fcc\uac00-\ud7af]/;
let oi;
try {
  oi = /* @__PURE__ */ new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u");
} catch {
}
function hr(n) {
  if (oi)
    return oi.test(n);
  for (let t = 0; t < n.length; t++) {
    let e = n[t];
    if (/\w/.test(e) || e > "" && (e.toUpperCase() != e.toLowerCase() || lr.test(e)))
      return !0;
  }
  return !1;
}
function ar(n) {
  return (t) => {
    if (!/\S/.test(t))
      return ot.Space;
    if (hr(t))
      return ot.Word;
    for (let e = 0; e < n.length; e++)
      if (t.indexOf(n[e]) > -1)
        return ot.Word;
    return ot.Other;
  };
}
class R {
  constructor(t, e, i, s, r, o) {
    this.config = t, this.doc = e, this.selection = i, this.values = s, this.status = t.statusTemplate.slice(), this.computeSlot = r, o && (o._state = this);
    for (let l = 0; l < this.config.dynamicSlots.length; l++)
      Ut(this, l << 1);
    this.computeSlot = null;
  }
  field(t, e = !0) {
    let i = this.config.address[t.id];
    if (i == null) {
      if (e)
        throw new RangeError("Field is not present in this state");
      return;
    }
    return Ut(this, i), Me(this, i);
  }
  /**
  Create a [transaction](https://codemirror.net/6/docs/ref/#state.Transaction) that updates this
  state. Any number of [transaction specs](https://codemirror.net/6/docs/ref/#state.TransactionSpec)
  can be passed. Unless
  [`sequential`](https://codemirror.net/6/docs/ref/#state.TransactionSpec.sequential) is set, the
  [changes](https://codemirror.net/6/docs/ref/#state.TransactionSpec.changes) (if any) of each spec
  are assumed to start in the _current_ document (not the document
  produced by previous specs), and its
  [selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection) and
  [effects](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) are assumed to refer
  to the document created by its _own_ changes. The resulting
  transaction contains the combined effect of all the different
  specs. For [selection](https://codemirror.net/6/docs/ref/#state.TransactionSpec.selection), later
  specs take precedence over earlier ones.
  */
  update(...t) {
    return js(this, t, !0);
  }
  /**
  @internal
  */
  applyTransaction(t) {
    let e = this.config, { base: i, compartments: s } = e;
    for (let l of t.effects)
      l.is(Ie.reconfigure) ? (e && (s = /* @__PURE__ */ new Map(), e.compartments.forEach((h, a) => s.set(a, h)), e = null), s.set(l.value.compartment, l.value.extension)) : l.is(I.reconfigure) ? (e = null, i = l.value) : l.is(I.appendConfig) && (e = null, i = Tt(i).concat(l.value));
    let r;
    e ? r = t.startState.values.slice() : (e = Ae.resolve(i, s, this), r = new R(e, this.doc, this.selection, e.dynamicSlots.map(() => null), (h, a) => a.reconfigure(h, this), null).values);
    let o = t.startState.facet(ni) ? t.newSelection : t.newSelection.asSingle();
    new R(e, t.newDoc, o, r, (l, h) => h.update(l, t), t);
  }
  /**
  Create a [transaction spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec) that
  replaces every selection range with the given content.
  */
  replaceSelection(t) {
    return typeof t == "string" && (t = this.toText(t)), this.changeByRange((e) => ({
      changes: { from: e.from, to: e.to, insert: t },
      range: y.cursor(e.from + t.length, -1)
    }));
  }
  /**
  Create a set of changes and a new selection by running the given
  function for each range in the active selection. The function
  can return an optional set of changes (in the coordinate space
  of the start document), plus an updated range (in the coordinate
  space of the document produced by the call's own changes). This
  method will merge all the changes and ranges into a single
  changeset and selection, and return it as a [transaction
  spec](https://codemirror.net/6/docs/ref/#state.TransactionSpec), which can be passed to
  [`update`](https://codemirror.net/6/docs/ref/#state.EditorState.update).
  */
  changeByRange(t) {
    let e = this.selection, i = t(e.ranges[0]), s = this.changes(i.changes), r = [i.range], o = Tt(i.effects);
    for (let l = 1; l < e.ranges.length; l++) {
      let h = t(e.ranges[l]), a = this.changes(h.changes), f = a.map(s);
      for (let u = 0; u < l; u++)
        r[u] = r[u].map(f);
      let c = s.mapDesc(a, !0);
      r.push(h.range.map(c)), s = s.compose(f), o = I.mapEffects(o, f).concat(I.mapEffects(Tt(h.effects), c));
    }
    return {
      changes: s,
      selection: y.create(r, e.mainIndex),
      effects: o
    };
  }
  /**
  Create a [change set](https://codemirror.net/6/docs/ref/#state.ChangeSet) from the given change
  description, taking the state's document length and line
  separator into account.
  */
  changes(t = []) {
    return t instanceof W ? t : W.of(t, this.doc.length, this.facet(R.lineSeparator));
  }
  /**
  Using the state's [line
  separator](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator), create a
  [`Text`](https://codemirror.net/6/docs/ref/#state.Text) instance from the given string.
  */
  toText(t) {
    return A.of(t.split(this.facet(R.lineSeparator) || _e));
  }
  /**
  Return the given range of the document as a string.
  */
  sliceDoc(t = 0, e = this.doc.length) {
    return this.doc.sliceString(t, e, this.lineBreak);
  }
  /**
  Get the value of a state [facet](https://codemirror.net/6/docs/ref/#state.Facet).
  */
  facet(t) {
    let e = this.config.address[t.id];
    return e == null ? t.default : (Ut(this, e), Me(this, e));
  }
  /**
  Convert this state to a JSON-serializable object. When custom
  fields should be serialized, you can pass them in as an object
  mapping property names (in the resulting object, which should
  not use `doc` or `selection`) to fields.
  */
  toJSON(t) {
    let e = {
      doc: this.sliceDoc(),
      selection: this.selection.toJSON()
    };
    if (t)
      for (let i in t) {
        let s = t[i];
        s instanceof Ct && this.config.address[s.id] != null && (e[i] = s.spec.toJSON(this.field(t[i]), this));
      }
    return e;
  }
  /**
  Deserialize a state from its JSON representation. When custom
  fields should be deserialized, pass the same object you passed
  to [`toJSON`](https://codemirror.net/6/docs/ref/#state.EditorState.toJSON) when serializing as
  third argument.
  */
  static fromJSON(t, e = {}, i) {
    if (!t || typeof t.doc != "string")
      throw new RangeError("Invalid JSON representation for EditorState");
    let s = [];
    if (i) {
      for (let r in i)
        if (Object.prototype.hasOwnProperty.call(t, r)) {
          let o = i[r], l = t[r];
          s.push(o.init((h) => o.spec.fromJSON(l, h)));
        }
    }
    return R.create({
      doc: t.doc,
      selection: y.fromJSON(t.selection),
      extensions: e.extensions ? s.concat([e.extensions]) : s
    });
  }
  /**
  Create a new state. You'll usually only need this when
  initializing an editor—updated states are created by applying
  transactions.
  */
  static create(t = {}) {
    let e = Ae.resolve(t.extensions || [], /* @__PURE__ */ new Map()), i = t.doc instanceof A ? t.doc : A.of((t.doc || "").split(e.staticFacet(R.lineSeparator) || _e)), s = t.selection ? t.selection instanceof y ? t.selection : y.single(t.selection.anchor, t.selection.head) : y.single(0);
    return Is(s, i.length), e.staticFacet(ni) || (s = s.asSingle()), new R(e, i, s, e.dynamicSlots.map(() => null), (r, o) => o.create(r), null);
  }
  /**
  The size (in columns) of a tab in the document, determined by
  the [`tabSize`](https://codemirror.net/6/docs/ref/#state.EditorState^tabSize) facet.
  */
  get tabSize() {
    return this.facet(R.tabSize);
  }
  /**
  Get the proper [line-break](https://codemirror.net/6/docs/ref/#state.EditorState^lineSeparator)
  string for this state.
  */
  get lineBreak() {
    return this.facet(R.lineSeparator) || `
`;
  }
  /**
  Returns true when the editor is
  [configured](https://codemirror.net/6/docs/ref/#state.EditorState^readOnly) to be read-only.
  */
  get readOnly() {
    return this.facet(qs);
  }
  /**
  Look up a translation for the given phrase (via the
  [`phrases`](https://codemirror.net/6/docs/ref/#state.EditorState^phrases) facet), or return the
  original string if no translation is found.
  
  If additional arguments are passed, they will be inserted in
  place of markers like `$1` (for the first value) and `$2`, etc.
  A single `$` is equivalent to `$1`, and `$$` will produce a
  literal dollar sign.
  */
  phrase(t, ...e) {
    for (let i of this.facet(R.phrases))
      if (Object.prototype.hasOwnProperty.call(i, t)) {
        t = i[t];
        break;
      }
    return e.length && (t = t.replace(/\$(\$|\d*)/g, (i, s) => {
      if (s == "$")
        return "$";
      let r = +(s || 1);
      return !r || r > e.length ? i : e[r - 1];
    })), t;
  }
  /**
  Find the values for a given language data field, provided by the
  the [`languageData`](https://codemirror.net/6/docs/ref/#state.EditorState^languageData) facet.
  
  Examples of language data fields are...
  
  - [`"commentTokens"`](https://codemirror.net/6/docs/ref/#commands.CommentTokens) for specifying
    comment syntax.
  - [`"autocomplete"`](https://codemirror.net/6/docs/ref/#autocomplete.autocompletion^config.override)
    for providing language-specific completion sources.
  - [`"wordChars"`](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) for adding
    characters that should be considered part of words in this
    language.
  - [`"closeBrackets"`](https://codemirror.net/6/docs/ref/#autocomplete.CloseBracketConfig) controls
    bracket closing behavior.
  */
  languageDataAt(t, e, i = -1) {
    let s = [];
    for (let r of this.facet(Hs))
      for (let o of r(this, e, i))
        Object.prototype.hasOwnProperty.call(o, t) && s.push(o[t]);
    return s;
  }
  /**
  Return a function that can categorize strings (expected to
  represent a single [grapheme cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak))
  into one of:
  
   - Word (contains an alphanumeric character or a character
     explicitly listed in the local language's `"wordChars"`
     language data, which should be a string)
   - Space (contains only whitespace)
   - Other (anything else)
  */
  charCategorizer(t) {
    let e = this.languageDataAt("wordChars", t);
    return ar(e.length ? e[0] : "");
  }
  /**
  Find the word at the given position, meaning the range
  containing all [word](https://codemirror.net/6/docs/ref/#state.CharCategory.Word) characters
  around it. If no word characters are adjacent to the position,
  this returns null.
  */
  wordAt(t) {
    let { text: e, from: i, length: s } = this.doc.lineAt(t), r = this.charCategorizer(t), o = t - i, l = t - i;
    for (; o > 0; ) {
      let h = st(e, o, !1);
      if (r(e.slice(h, o)) != ot.Word)
        break;
      o = h;
    }
    for (; l < s; ) {
      let h = st(e, l);
      if (r(e.slice(l, h)) != ot.Word)
        break;
      l = h;
    }
    return o == l ? null : y.range(o + i, l + i);
  }
}
R.allowMultipleSelections = ni;
R.tabSize = /* @__PURE__ */ v.define({
  combine: (n) => n.length ? n[0] : 4
});
R.lineSeparator = Fs;
R.readOnly = qs;
R.phrases = /* @__PURE__ */ v.define({
  compare(n, t) {
    let e = Object.keys(n), i = Object.keys(t);
    return e.length == i.length && e.every((s) => n[s] == t[s]);
  }
});
R.languageData = Hs;
R.changeFilter = Vs;
R.transactionFilter = zs;
R.transactionExtender = Ks;
Ie.reconfigure = /* @__PURE__ */ I.define();
class St {
  /**
  Compare this value with another value. Used when comparing
  rangesets. The default implementation compares by identity.
  Unless you are only creating a fixed number of unique instances
  of your value type, it is a good idea to implement this
  properly.
  */
  eq(t) {
    return this == t;
  }
  /**
  Create a [range](https://codemirror.net/6/docs/ref/#state.Range) with this value.
  */
  range(t, e = t) {
    return te.create(t, e, this);
  }
}
St.prototype.startSide = St.prototype.endSide = 0;
St.prototype.point = !1;
St.prototype.mapMode = G.TrackDel;
function Ri(n, t) {
  return n == t || n.constructor == t.constructor && n.eq(t);
}
class te {
  constructor(t, e, i) {
    this.from = t, this.to = e, this.value = i;
  }
  /**
  @internal
  */
  static create(t, e, i) {
    return new te(t, e, i);
  }
}
function li(n, t) {
  return n.from - t.from || n.value.startSide - t.value.startSide;
}
class Ei {
  constructor(t, e, i, s) {
    this.from = t, this.to = e, this.value = i, this.maxPoint = s;
  }
  get length() {
    return At(this.to);
  }
  // Find the index of the given position and side. Use the ranges'
  // `from` pos when `end == false`, `to` when `end == true`.
  findIndex(t, e, i, s = 0) {
    let r = i ? this.to : this.from;
    for (let o = s, l = r.length; ; ) {
      if (o == l)
        return o;
      let h = o + l >> 1, a = r[h] - t || (i ? this.value[h].endSide : this.value[h].startSide) - e;
      if (h == o)
        return a >= 0 ? o : l;
      a >= 0 ? l = h : o = h + 1;
    }
  }
  between(t, e, i, s) {
    for (let r = this.findIndex(e, -1e9, !0), o = this.findIndex(i, 1e9, !1, r); r < o; r++)
      if (s(this.from[r] + t, this.to[r] + t, this.value[r]) === !1)
        return !1;
  }
  map(t, e, i, s, r) {
    let o = [], l = [], h = [], a = -1, f = -1;
    t: for (let c = 0; c < this.value.length; c++) {
      let u = this.value[c], d = this.from[c] + t, g = this.to[c] + t, p, m;
      if (d == g) {
        let w = e.mapPos(d, u.startSide, u.mapMode);
        if (w == null || (p = m = w, u.startSide != u.endSide && (m = e.mapPos(d, u.endSide), m < p)))
          continue;
      } else if (p = e.mapPos(d, u.startSide), m = e.mapPos(g, u.endSide), p > m || p == m && u.startSide > 0 && u.endSide <= 0)
        continue;
      if (!((m - p || u.endSide - u.startSide) < 0))
        if (a < 0 && (a = p), u.point && (f = Math.max(f, m - p)), (p - i || u.startSide - s) >= 0)
          o.push(u), l.push(p - a), h.push(m - a), i = m, s = u.endSide;
        else {
          if (p == m)
            for (let w = o.length; w > 0; w--) {
              if ((p - (h[w - 1] + a) || u.startSide - o[w - 1].endSide) >= 0) {
                o.splice(w, 0, u), l.splice(w, 0, p - a), h.splice(w, 0, m - a);
                continue t;
              }
              if ((p - (l[w - 1] + a) || u.endSide - o[w - 1].startSide) > 0)
                break;
            }
          r(p, m, u);
        }
    }
    return { mapped: o.length ? new Ei(l, h, o, f) : null, pos: a };
  }
}
class T {
  constructor(t, e, i, s) {
    this.chunkPos = t, this.chunk = e, this.nextLayer = i, this.maxPoint = s;
  }
  /**
  @internal
  */
  static create(t, e, i, s) {
    return new T(t, e, i, s);
  }
  /**
  @internal
  */
  get length() {
    let t = this.chunk.length - 1;
    return t < 0 ? 0 : Math.max(this.chunkEnd(t), this.nextLayer.length);
  }
  /**
  The number of ranges in the set.
  */
  get size() {
    if (this.isEmpty)
      return 0;
    let t = this.nextLayer.size;
    for (let e of this.chunk)
      t += e.value.length;
    return t;
  }
  /**
  @internal
  */
  chunkEnd(t) {
    return this.chunkPos[t] + this.chunk[t].length;
  }
  /**
  Update the range set, optionally adding new ranges or filtering
  out existing ones.
  
  (Note: The type parameter is just there as a kludge to work
  around TypeScript variance issues that prevented `RangeSet<X>`
  from being a subtype of `RangeSet<Y>` when `X` is a subtype of
  `Y`.)
  */
  update(t) {
    let { add: e = [], sort: i = !1, filterFrom: s = 0, filterTo: r = this.length } = t, o = t.filter;
    if (e.length == 0 && !o)
      return this;
    if (i && (e = e.slice().sort(li)), this.isEmpty)
      return e.length ? T.of(e) : this;
    let l = new Ys(this, null, -1).goto(0), h = 0, a = [], f = new Gt();
    for (; l.value || h < e.length; )
      if (h < e.length && (l.from - e[h].from || l.startSide - e[h].value.startSide) >= 0) {
        let c = e[h++];
        f.addInner(c.from, c.to, c.value, !1) || a.push(c);
      } else l.rangeIndex == 1 && l.chunkIndex < this.chunk.length && (h == e.length || this.chunkEnd(l.chunkIndex) < e[h].from) && (!o || s > this.chunkEnd(l.chunkIndex) || r < this.chunkPos[l.chunkIndex]) && f.addChunk(this.chunkPos[l.chunkIndex], this.chunk[l.chunkIndex]) ? l.nextChunk() : ((!o || s > l.to || r < l.from || o(l.from, l.to, l.value)) && (f.addInner(l.from, l.to, l.value, !1) || a.push(te.create(l.from, l.to, l.value))), l.next());
    return f.finishInner(this.nextLayer.isEmpty && !a.length ? T.empty : this.nextLayer.update({ add: a, filter: o, filterFrom: s, filterTo: r }));
  }
  /**
  Map this range set through a set of changes, return the new set.
  */
  map(t) {
    if (t.empty || this.isEmpty)
      return this;
    let e = [], i = [], s = -1, r, o = (h, a, f) => {
      r || (r = new Gt()), r.addRange(h, a, f, !1);
    };
    for (let h = 0; h < this.chunk.length; h++) {
      let a = this.chunkPos[h], f = this.chunk[h], c = t.touchesRange(a, a + f.length);
      if (c === !1)
        s = Math.max(s, f.maxPoint), e.push(f), i.push(t.mapPos(a));
      else if (c === !0) {
        let [u, d] = e.length ? [At(i) + At(e).length, At(At(e).value).endSide] : [-1, -1], { mapped: g, pos: p } = f.map(a, t, u, d, o);
        g && (s = Math.max(s, g.maxPoint), e.push(g), i.push(p));
      }
    }
    let l = this.nextLayer.map(t);
    return r && (l = r.finishInner(l)), e.length == 0 ? l : new T(i, e, l || T.empty, s);
  }
  /**
  Iterate over the ranges that touch the region `from` to `to`,
  calling `f` for each. There is no guarantee that the ranges will
  be reported in any specific order. When the callback returns
  `false`, iteration stops.
  */
  between(t, e, i) {
    if (!this.isEmpty) {
      for (let s = 0; s < this.chunk.length; s++) {
        let r = this.chunkPos[s], o = this.chunk[s];
        if (e >= r && t <= r + o.length && o.between(r, t - r, e - r, i) === !1)
          return;
      }
      this.nextLayer.between(t, e, i);
    }
  }
  /**
  Iterate over the ranges in this set, in order, including all
  ranges that end at or after `from`.
  */
  iter(t = 0) {
    return ee.from([this]).goto(t);
  }
  /**
  @internal
  */
  get isEmpty() {
    return this.nextLayer == this;
  }
  /**
  Iterate over the ranges in a collection of sets, in order,
  starting from `from`.
  */
  static iter(t, e = 0) {
    return ee.from(t).goto(e);
  }
  /**
  Iterate over two groups of sets, calling methods on `comparator`
  to notify it of possible differences.
  */
  static compare(t, e, i, s, r = -1) {
    let o = t.filter((c) => c.maxPoint > 0 || !c.isEmpty && c.maxPoint >= r), l = e.filter((c) => c.maxPoint > 0 || !c.isEmpty && c.maxPoint >= r), h = Ui(o, l, i), a = new Kt(o, h, r), f = new Kt(l, h, r);
    i.iterGaps((c, u, d) => Gi(a, c, f, u, d, s)), i.empty && i.length == 0 && Gi(a, 0, f, 0, 0, s);
  }
  /**
  Compare the contents of two groups of range sets, returning true
  if they are equivalent in the given range.
  */
  static eq(t, e, i = 0, s) {
    s == null && (s = 999999999);
    let r = t.filter((f) => !f.isEmpty && e.indexOf(f) < 0), o = e.filter((f) => !f.isEmpty && t.indexOf(f) < 0);
    if (r.length != o.length)
      return !1;
    if (!r.length)
      return !0;
    let l = Ui(r, o), h = new Kt(r, l, 0).goto(i), a = new Kt(o, l, 0).goto(i);
    for (; ; ) {
      if (h.to != a.to || !hi(h.active, a.active) || h.point && (!a.point || !Ri(h.point, a.point)))
        return !1;
      if (h.to > s)
        return !0;
      h.next(), a.next();
    }
  }
  /**
  Iterate over a group of range sets at the same time, notifying
  the iterator about the ranges covering every given piece of
  content. Returns the open count (see
  [`SpanIterator.span`](https://codemirror.net/6/docs/ref/#state.SpanIterator.span)) at the end
  of the iteration.
  */
  static spans(t, e, i, s, r = -1) {
    let o = new Kt(t, null, r).goto(e), l = e, h = o.openStart;
    for (; ; ) {
      let a = Math.min(o.to, i);
      if (o.point) {
        let f = o.activeForPoint(o.to), c = o.pointFrom < e ? f.length + 1 : o.point.startSide < 0 ? f.length : Math.min(f.length, h);
        s.point(l, a, o.point, f, c, o.pointRank), h = Math.min(o.openEnd(a), f.length);
      } else a > l && (s.span(l, a, o.active, h), h = o.openEnd(a));
      if (o.to > i)
        return h + (o.point && o.to > i ? 1 : 0);
      l = o.to, o.next();
    }
  }
  /**
  Create a range set for the given range or array of ranges. By
  default, this expects the ranges to be _sorted_ (by start
  position and, if two start at the same position,
  `value.startSide`). You can pass `true` as second argument to
  cause the method to sort them.
  */
  static of(t, e = !1) {
    let i = new Gt();
    for (let s of t instanceof te ? [t] : e ? fr(t) : t)
      i.add(s.from, s.to, s.value);
    return i.finish();
  }
  /**
  Join an array of range sets into a single set.
  */
  static join(t) {
    if (!t.length)
      return T.empty;
    let e = At(t);
    for (let i = t.length - 2; i >= 0; i--)
      for (let s = t[i]; s != T.empty; s = s.nextLayer)
        e = new T(s.chunkPos, s.chunk, e, Math.max(s.maxPoint, e.maxPoint));
    return e;
  }
}
T.empty = /* @__PURE__ */ new T([], [], null, -1);
function At(n) {
  return n[n.length - 1];
}
function fr(n) {
  if (n.length > 1)
    for (let t = n[0], e = 1; e < n.length; e++) {
      let i = n[e];
      if (li(t, i) > 0)
        return n.slice().sort(li);
      t = i;
    }
  return n;
}
T.empty.nextLayer = T.empty;
class Gt {
  finishChunk(t) {
    this.chunks.push(new Ei(this.from, this.to, this.value, this.maxPoint)), this.chunkPos.push(this.chunkStart), this.chunkStart = -1, this.setMaxPoint = Math.max(this.setMaxPoint, this.maxPoint), this.maxPoint = -1, t && (this.from = [], this.to = [], this.value = []);
  }
  /**
  Create an empty builder.
  */
  constructor() {
    this.chunks = [], this.chunkPos = [], this.chunkStart = -1, this.last = null, this.lastFrom = -1e9, this.lastTo = -1e9, this.from = [], this.to = [], this.value = [], this.maxPoint = -1, this.setMaxPoint = -1, this.nextLayer = null;
  }
  /**
  Add a range. Ranges should be added in sorted (by `from` and
  `value.startSide`) order.
  */
  add(t, e, i) {
    this.addRange(t, e, i, !0);
  }
  /**
  @internal
  */
  addRange(t, e, i, s) {
    this.addInner(t, e, i, s) || (this.nextLayer || (this.nextLayer = new Gt())).addRange(t, e, i, s);
  }
  /**
  @internal
  */
  addInner(t, e, i, s) {
    let r = t - this.lastTo || i.startSide - this.last.endSide;
    if (s && r <= 0 && (t - this.lastFrom || i.startSide - this.last.startSide) < 0)
      throw new Error("Ranges must be added sorted by `from` position and `startSide`");
    return r < 0 ? !1 : (this.from.length == 250 && this.finishChunk(!0), this.chunkStart < 0 && (this.chunkStart = t), this.from.push(t - this.chunkStart), this.to.push(e - this.chunkStart), this.last = i, this.lastFrom = t, this.lastTo = e, this.value.push(i), i.point && (this.maxPoint = Math.max(this.maxPoint, e - t)), !0);
  }
  /**
  @internal
  */
  addChunk(t, e) {
    if ((t - this.lastTo || e.value[0].startSide - this.last.endSide) < 0)
      return !1;
    this.from.length && this.finishChunk(!0), this.setMaxPoint = Math.max(this.setMaxPoint, e.maxPoint), this.chunks.push(e), this.chunkPos.push(t);
    let i = e.value.length - 1;
    return this.last = e.value[i], this.lastFrom = e.from[i] + t, this.lastTo = e.to[i] + t, !0;
  }
  /**
  Finish the range set. Returns the new set. The builder can't be
  used anymore after this has been called.
  */
  finish() {
    return this.finishInner(T.empty);
  }
  /**
  @internal
  */
  finishInner(t) {
    if (this.from.length && this.finishChunk(!1), this.chunks.length == 0)
      return t;
    let e = T.create(this.chunkPos, this.chunks, this.nextLayer ? this.nextLayer.finishInner(t) : t, this.setMaxPoint);
    return this.from = null, e;
  }
}
function Ui(n, t, e) {
  let i = /* @__PURE__ */ new Map();
  for (let r of n)
    for (let o = 0; o < r.chunk.length; o++)
      r.chunk[o].maxPoint <= 0 && i.set(r.chunk[o], r.chunkPos[o]);
  let s = /* @__PURE__ */ new Set();
  for (let r of t)
    for (let o = 0; o < r.chunk.length; o++) {
      let l = i.get(r.chunk[o]);
      l != null && (e ? e.mapPos(l) : l) == r.chunkPos[o] && !(e != null && e.touchesRange(l, l + r.chunk[o].length)) && s.add(r.chunk[o]);
    }
  return s;
}
class Ys {
  constructor(t, e, i, s = 0) {
    this.layer = t, this.skip = e, this.minPoint = i, this.rank = s;
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  get endSide() {
    return this.value ? this.value.endSide : 0;
  }
  goto(t, e = -1e9) {
    return this.chunkIndex = this.rangeIndex = 0, this.gotoInner(t, e, !1), this;
  }
  gotoInner(t, e, i) {
    for (; this.chunkIndex < this.layer.chunk.length; ) {
      let s = this.layer.chunk[this.chunkIndex];
      if (!(this.skip && this.skip.has(s) || this.layer.chunkEnd(this.chunkIndex) < t || s.maxPoint < this.minPoint))
        break;
      this.chunkIndex++, i = !1;
    }
    if (this.chunkIndex < this.layer.chunk.length) {
      let s = this.layer.chunk[this.chunkIndex].findIndex(t - this.layer.chunkPos[this.chunkIndex], e, !0);
      (!i || this.rangeIndex < s) && this.setRangeIndex(s);
    }
    this.next();
  }
  forward(t, e) {
    (this.to - t || this.endSide - e) < 0 && this.gotoInner(t, e, !0);
  }
  next() {
    for (; ; )
      if (this.chunkIndex == this.layer.chunk.length) {
        this.from = this.to = 1e9, this.value = null;
        break;
      } else {
        let t = this.layer.chunkPos[this.chunkIndex], e = this.layer.chunk[this.chunkIndex], i = t + e.from[this.rangeIndex];
        if (this.from = i, this.to = t + e.to[this.rangeIndex], this.value = e.value[this.rangeIndex], this.setRangeIndex(this.rangeIndex + 1), this.minPoint < 0 || this.value.point && this.to - this.from >= this.minPoint)
          break;
      }
  }
  setRangeIndex(t) {
    if (t == this.layer.chunk[this.chunkIndex].value.length) {
      if (this.chunkIndex++, this.skip)
        for (; this.chunkIndex < this.layer.chunk.length && this.skip.has(this.layer.chunk[this.chunkIndex]); )
          this.chunkIndex++;
      this.rangeIndex = 0;
    } else
      this.rangeIndex = t;
  }
  nextChunk() {
    this.chunkIndex++, this.rangeIndex = 0, this.next();
  }
  compare(t) {
    return this.from - t.from || this.startSide - t.startSide || this.rank - t.rank || this.to - t.to || this.endSide - t.endSide;
  }
}
class ee {
  constructor(t) {
    this.heap = t;
  }
  static from(t, e = null, i = -1) {
    let s = [];
    for (let r = 0; r < t.length; r++)
      for (let o = t[r]; !o.isEmpty; o = o.nextLayer)
        o.maxPoint >= i && s.push(new Ys(o, e, i, r));
    return s.length == 1 ? s[0] : new ee(s);
  }
  get startSide() {
    return this.value ? this.value.startSide : 0;
  }
  goto(t, e = -1e9) {
    for (let i of this.heap)
      i.goto(t, e);
    for (let i = this.heap.length >> 1; i >= 0; i--)
      Ke(this.heap, i);
    return this.next(), this;
  }
  forward(t, e) {
    for (let i of this.heap)
      i.forward(t, e);
    for (let i = this.heap.length >> 1; i >= 0; i--)
      Ke(this.heap, i);
    (this.to - t || this.value.endSide - e) < 0 && this.next();
  }
  next() {
    if (this.heap.length == 0)
      this.from = this.to = 1e9, this.value = null, this.rank = -1;
    else {
      let t = this.heap[0];
      this.from = t.from, this.to = t.to, this.value = t.value, this.rank = t.rank, t.value && t.next(), Ke(this.heap, 0);
    }
  }
}
function Ke(n, t) {
  for (let e = n[t]; ; ) {
    let i = (t << 1) + 1;
    if (i >= n.length)
      break;
    let s = n[i];
    if (i + 1 < n.length && s.compare(n[i + 1]) >= 0 && (s = n[i + 1], i++), e.compare(s) < 0)
      break;
    n[i] = e, n[t] = s, t = i;
  }
}
class Kt {
  constructor(t, e, i) {
    this.minPoint = i, this.active = [], this.activeTo = [], this.activeRank = [], this.minActive = -1, this.point = null, this.pointFrom = 0, this.pointRank = 0, this.to = -1e9, this.endSide = 0, this.openStart = -1, this.cursor = ee.from(t, e, i);
  }
  goto(t, e = -1e9) {
    return this.cursor.goto(t, e), this.active.length = this.activeTo.length = this.activeRank.length = 0, this.minActive = -1, this.to = t, this.endSide = e, this.openStart = -1, this.next(), this;
  }
  forward(t, e) {
    for (; this.minActive > -1 && (this.activeTo[this.minActive] - t || this.active[this.minActive].endSide - e) < 0; )
      this.removeActive(this.minActive);
    this.cursor.forward(t, e);
  }
  removeActive(t) {
    ue(this.active, t), ue(this.activeTo, t), ue(this.activeRank, t), this.minActive = Xi(this.active, this.activeTo);
  }
  addActive(t) {
    let e = 0, { value: i, to: s, rank: r } = this.cursor;
    for (; e < this.activeRank.length && (r - this.activeRank[e] || s - this.activeTo[e]) > 0; )
      e++;
    de(this.active, e, i), de(this.activeTo, e, s), de(this.activeRank, e, r), t && de(t, e, this.cursor.from), this.minActive = Xi(this.active, this.activeTo);
  }
  // After calling this, if `this.point` != null, the next range is a
  // point. Otherwise, it's a regular range, covered by `this.active`.
  next() {
    let t = this.to, e = this.point;
    this.point = null;
    let i = this.openStart < 0 ? [] : null;
    for (; ; ) {
      let s = this.minActive;
      if (s > -1 && (this.activeTo[s] - this.cursor.from || this.active[s].endSide - this.cursor.startSide) < 0) {
        if (this.activeTo[s] > t) {
          this.to = this.activeTo[s], this.endSide = this.active[s].endSide;
          break;
        }
        this.removeActive(s), i && ue(i, s);
      } else if (this.cursor.value)
        if (this.cursor.from > t) {
          this.to = this.cursor.from, this.endSide = this.cursor.startSide;
          break;
        } else {
          let r = this.cursor.value;
          if (!r.point)
            this.addActive(i), this.cursor.next();
          else if (e && this.cursor.to == this.to && this.cursor.from < this.cursor.to)
            this.cursor.next();
          else {
            this.point = r, this.pointFrom = this.cursor.from, this.pointRank = this.cursor.rank, this.to = this.cursor.to, this.endSide = r.endSide, this.cursor.next(), this.forward(this.to, this.endSide);
            break;
          }
        }
      else {
        this.to = this.endSide = 1e9;
        break;
      }
    }
    if (i) {
      this.openStart = 0;
      for (let s = i.length - 1; s >= 0 && i[s] < t; s--)
        this.openStart++;
    }
  }
  activeForPoint(t) {
    if (!this.active.length)
      return this.active;
    let e = [];
    for (let i = this.active.length - 1; i >= 0 && !(this.activeRank[i] < this.pointRank); i--)
      (this.activeTo[i] > t || this.activeTo[i] == t && this.active[i].endSide >= this.point.endSide) && e.push(this.active[i]);
    return e.reverse();
  }
  openEnd(t) {
    let e = 0;
    for (let i = this.activeTo.length - 1; i >= 0 && this.activeTo[i] > t; i--)
      e++;
    return e;
  }
}
function Gi(n, t, e, i, s, r) {
  n.goto(t), e.goto(i);
  let o = i + s, l = i, h = i - t, a = !!r.boundChange;
  for (let f = !1; ; ) {
    let c = n.to + h - e.to, u = c || n.endSide - e.endSide, d = u < 0 ? n.to + h : e.to, g = Math.min(d, o);
    if (n.point || e.point ? (n.point && e.point && Ri(n.point, e.point) && hi(n.activeForPoint(n.to), e.activeForPoint(e.to)) || r.comparePoint(l, g, n.point, e.point), f = !1) : (f && (r.boundChange(l), f = !1), g > l && !hi(n.active, e.active) && r.compareRange(l, g, n.active, e.active), a && g < o && (c || n.openEnd(d) != e.openEnd(d)) && (f = !0)), d > o)
      break;
    l = d, u <= 0 && n.next(), u >= 0 && e.next();
  }
}
function hi(n, t) {
  if (n.length != t.length)
    return !1;
  for (let e = 0; e < n.length; e++)
    if (n[e] != t[e] && !Ri(n[e], t[e]))
      return !1;
  return !0;
}
function ue(n, t) {
  for (let e = t, i = n.length - 1; e < i; e++)
    n[e] = n[e + 1];
  n.pop();
}
function de(n, t, e) {
  for (let i = n.length - 1; i >= t; i--)
    n[i + 1] = n[i];
  n[t] = e;
}
function Xi(n, t) {
  let e = -1, i = 1e9;
  for (let s = 0; s < t.length; s++)
    (t[s] - i || n[s].endSide - n[e].endSide) < 0 && (e = s, i = t[s]);
  return e;
}
function cr(n, t, e, i) {
  for (let s = 0, r = 0; ; ) {
    if (r >= t)
      return s;
    if (s == n.length)
      break;
    r += n.charCodeAt(s) == 9 ? e - r % e : 1, s = st(n, s);
  }
  return n.length;
}
const ai = "ͼ", Ji = typeof Symbol > "u" ? "__" + ai : Symbol.for(ai), fi = typeof Symbol > "u" ? "__styleSet" + Math.floor(Math.random() * 1e8) : Symbol("styleSet"), Qi = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : {};
class Lt {
  // :: (Object<Style>, ?{finish: ?(string) → string})
  // Create a style module from the given spec.
  //
  // When `finish` is given, it is called on regular (non-`@`)
  // selectors (after `&` expansion) to compute the final selector.
  constructor(t, e) {
    this.rules = [];
    let { finish: i } = e || {};
    function s(o) {
      return /^@/.test(o) ? [o] : o.split(/,\s*/);
    }
    function r(o, l, h, a) {
      let f = [], c = /^@(\w+)\b/.exec(o[0]), u = c && c[1] == "keyframes";
      if (c && l == null) return h.push(o[0] + ";");
      for (let d in l) {
        let g = l[d];
        if (/&/.test(d))
          r(
            d.split(/,\s*/).map((p) => o.map((m) => p.replace(/&/, m))).reduce((p, m) => p.concat(m)),
            g,
            h
          );
        else if (g && typeof g == "object") {
          if (!c) throw new RangeError("The value of a property (" + d + ") should be a primitive value.");
          r(s(d), g, f, u);
        } else g != null && f.push(d.replace(/_.*/, "").replace(/[A-Z]/g, (p) => "-" + p.toLowerCase()) + ": " + g + ";");
      }
      (f.length || u) && h.push((i && !c && !a ? o.map(i) : o).join(", ") + " {" + f.join(" ") + "}");
    }
    for (let o in t) r(s(o), t[o], this.rules);
  }
  // :: () → string
  // Returns a string containing the module's CSS rules.
  getRules() {
    return this.rules.join(`
`);
  }
  // :: () → string
  // Generate a new unique CSS class name.
  static newName() {
    let t = Qi[Ji] || 1;
    return Qi[Ji] = t + 1, ai + t.toString(36);
  }
  // :: (union<Document, ShadowRoot>, union<[StyleModule], StyleModule>, ?{nonce: ?string})
  //
  // Mount the given set of modules in the given DOM root, which ensures
  // that the CSS rules defined by the module are available in that
  // context.
  //
  // Rules are only added to the document once per root.
  //
  // Rule order will follow the order of the modules, so that rules from
  // modules later in the array take precedence of those from earlier
  // modules. If you call this function multiple times for the same root
  // in a way that changes the order of already mounted modules, the old
  // order will be changed.
  //
  // If a Content Security Policy nonce is provided, it is added to
  // the `<style>` tag generated by the library.
  static mount(t, e, i) {
    let s = t[fi], r = i && i.nonce;
    s ? r && s.setNonce(r) : s = new ur(t, r), s.mount(Array.isArray(e) ? e : [e], t);
  }
}
let Zi = /* @__PURE__ */ new Map();
class ur {
  constructor(t, e) {
    let i = t.ownerDocument || t, s = i.defaultView;
    if (!t.head && t.adoptedStyleSheets && s.CSSStyleSheet) {
      let r = Zi.get(i);
      if (r) return t[fi] = r;
      this.sheet = new s.CSSStyleSheet(), Zi.set(i, this);
    } else
      this.styleTag = i.createElement("style"), e && this.styleTag.setAttribute("nonce", e);
    this.modules = [], t[fi] = this;
  }
  mount(t, e) {
    let i = this.sheet, s = 0, r = 0, o = !1;
    for (let l = 0; l < t.length; l++) {
      let h = t[l], a = this.modules.indexOf(h);
      if (a < r && a > -1 && (this.modules.splice(a, 1), o = !0, r--, a = -1), a == -1) {
        if (this.modules.splice(r++, 0, h), o = !0, i) for (let f = 0; f < h.rules.length; f++)
          i.insertRule(h.rules[f], s++);
      } else {
        for (; r < a; ) s += this.modules[r++].rules.length;
        s += h.rules.length, r++;
      }
    }
    if (i)
      e.adoptedStyleSheets.indexOf(this.sheet) < 0 && (e.adoptedStyleSheets = [this.sheet, ...e.adoptedStyleSheets]);
    else {
      if (o) {
        let h = "";
        for (let a = 0; a < this.modules.length; a++)
          h += this.modules[a].getRules() + `
`;
        this.styleTag.textContent = h;
      }
      let l = e.head || e;
      this.styleTag.parentNode != l && l.insertBefore(this.styleTag, l.firstChild);
    }
  }
  setNonce(t) {
    this.styleTag && this.styleTag.getAttribute("nonce") != t && this.styleTag.setAttribute("nonce", t);
  }
}
var gt = {
  8: "Backspace",
  9: "Tab",
  10: "Enter",
  12: "NumLock",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  20: "CapsLock",
  27: "Escape",
  32: " ",
  33: "PageUp",
  34: "PageDown",
  35: "End",
  36: "Home",
  37: "ArrowLeft",
  38: "ArrowUp",
  39: "ArrowRight",
  40: "ArrowDown",
  44: "PrintScreen",
  45: "Insert",
  46: "Delete",
  59: ";",
  61: "=",
  91: "Meta",
  92: "Meta",
  106: "*",
  107: "+",
  108: ",",
  109: "-",
  110: ".",
  111: "/",
  144: "NumLock",
  145: "ScrollLock",
  160: "Shift",
  161: "Shift",
  162: "Control",
  163: "Control",
  164: "Alt",
  165: "Alt",
  173: "-",
  186: ";",
  187: "=",
  188: ",",
  189: "-",
  190: ".",
  191: "/",
  192: "`",
  219: "[",
  220: "\\",
  221: "]",
  222: "'"
}, ie = {
  48: ")",
  49: "!",
  50: "@",
  51: "#",
  52: "$",
  53: "%",
  54: "^",
  55: "&",
  56: "*",
  57: "(",
  59: ":",
  61: "+",
  173: "_",
  186: ":",
  187: "+",
  188: "<",
  189: "_",
  190: ">",
  191: "?",
  192: "~",
  219: "{",
  220: "|",
  221: "}",
  222: '"'
}, dr = typeof navigator < "u" && /Mac/.test(navigator.platform), gr = typeof navigator < "u" && /MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);
for (var V = 0; V < 10; V++) gt[48 + V] = gt[96 + V] = String(V);
for (var V = 1; V <= 24; V++) gt[V + 111] = "F" + V;
for (var V = 65; V <= 90; V++)
  gt[V] = String.fromCharCode(V + 32), ie[V] = String.fromCharCode(V);
for (var qe in gt) ie.hasOwnProperty(qe) || (ie[qe] = gt[qe]);
function pr(n) {
  var t = dr && n.metaKey && n.shiftKey && !n.ctrlKey && !n.altKey || gr && n.shiftKey && n.key && n.key.length == 1 || n.key == "Unidentified", e = !t && n.key || (n.shiftKey ? ie : gt)[n.keyCode] || n.key || "Unidentified";
  return e == "Esc" && (e = "Escape"), e == "Del" && (e = "Delete"), e == "Left" && (e = "ArrowLeft"), e == "Up" && (e = "ArrowUp"), e == "Right" && (e = "ArrowRight"), e == "Down" && (e = "ArrowDown"), e;
}
let q = typeof navigator < "u" ? navigator : { userAgent: "", vendor: "", platform: "" }, ci = typeof document < "u" ? document : { documentElement: { style: {} } };
const ui = /* @__PURE__ */ /Edge\/(\d+)/.exec(q.userAgent), Us = /* @__PURE__ */ /MSIE \d/.test(q.userAgent), di = /* @__PURE__ */ /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(q.userAgent), We = !!(Us || di || ui), _i = !We && /* @__PURE__ */ /gecko\/(\d+)/i.test(q.userAgent), $e = !We && /* @__PURE__ */ /Chrome\/(\d+)/.exec(q.userAgent), ts = "webkitFontSmoothing" in ci.documentElement.style, gi = !We && /* @__PURE__ */ /Apple Computer/.test(q.vendor), es = gi && (/* @__PURE__ */ /Mobile\/\w+/.test(q.userAgent) || q.maxTouchPoints > 2);
var b = {
  mac: es || /* @__PURE__ */ /Mac/.test(q.platform),
  windows: /* @__PURE__ */ /Win/.test(q.platform),
  linux: /* @__PURE__ */ /Linux|X11/.test(q.platform),
  ie: We,
  ie_version: Us ? ci.documentMode || 6 : di ? +di[1] : ui ? +ui[1] : 0,
  gecko: _i,
  gecko_version: _i ? +(/* @__PURE__ */ /Firefox\/(\d+)/.exec(q.userAgent) || [0, 0])[1] : 0,
  chrome: !!$e,
  chrome_version: $e ? +$e[1] : 0,
  ios: es,
  android: /* @__PURE__ */ /Android\b/.test(q.userAgent),
  webkit: ts,
  webkit_version: ts ? +(/* @__PURE__ */ /\bAppleWebKit\/(\d+)/.exec(q.userAgent) || [0, 0])[1] : 0,
  safari: gi,
  safari_version: gi ? +(/* @__PURE__ */ /\bVersion\/(\d+(\.\d+)?)/.exec(q.userAgent) || [0, 0])[1] : 0,
  tabSize: ci.documentElement.style.tabSize != null ? "tab-size" : "-moz-tab-size"
};
function Li(n, t) {
  for (let e in n)
    e == "class" && t.class ? t.class += " " + n.class : e == "style" && t.style ? t.style += ";" + n.style : t[e] = n[e];
  return t;
}
const Oe = /* @__PURE__ */ Object.create(null);
function Pi(n, t, e) {
  if (n == t)
    return !0;
  n || (n = Oe), t || (t = Oe);
  let i = Object.keys(n), s = Object.keys(t);
  if (i.length - 0 != s.length - 0)
    return !1;
  for (let r of i)
    if (r != e && (s.indexOf(r) == -1 || n[r] !== t[r]))
      return !1;
  return !0;
}
function mr(n, t) {
  for (let e = n.attributes.length - 1; e >= 0; e--) {
    let i = n.attributes[e].name;
    t[i] == null && n.removeAttribute(i);
  }
  for (let e in t) {
    let i = t[e];
    e == "style" ? n.style.cssText = i : n.getAttribute(e) != i && n.setAttribute(e, i);
  }
}
function is(n, t, e) {
  let i = !1;
  if (t)
    for (let s in t)
      e && s in e || (i = !0, s == "style" ? n.style.cssText = "" : n.removeAttribute(s));
  if (e)
    for (let s in e)
      t && t[s] == e[s] || (i = !0, s == "style" ? n.style.cssText = e[s] : n.setAttribute(s, e[s]));
  return i;
}
function wr(n) {
  let t = /* @__PURE__ */ Object.create(null);
  for (let e = 0; e < n.attributes.length; e++) {
    let i = n.attributes[e];
    t[i.name] = i.value;
  }
  return t;
}
class le {
  /**
  Compare this instance to another instance of the same type.
  (TypeScript can't express this, but only instances of the same
  specific class will be passed to this method.) This is used to
  avoid redrawing widgets when they are replaced by a new
  decoration of the same type. The default implementation just
  returns `false`, which will cause new instances of the widget to
  always be redrawn.
  */
  eq(t) {
    return !1;
  }
  /**
  Update a DOM element created by a widget of the same type (but
  different, non-`eq` content) to reflect this widget. May return
  true to indicate that it could update, false to indicate it
  couldn't (in which case the widget will be redrawn). The default
  implementation just returns false.
  */
  updateDOM(t, e, i) {
    return !1;
  }
  /**
  @internal
  */
  compare(t) {
    return this == t || this.constructor == t.constructor && this.eq(t);
  }
  /**
  The estimated height this widget will have, to be used when
  estimating the height of content that hasn't been drawn. May
  return -1 to indicate you don't know. The default implementation
  returns -1.
  */
  get estimatedHeight() {
    return -1;
  }
  /**
  For inline widgets that are displayed inline (as opposed to
  `inline-block`) and introduce line breaks (through `<br>` tags
  or textual newlines), this must indicate the amount of line
  breaks they introduce. Defaults to 0.
  */
  get lineBreaks() {
    return 0;
  }
  /**
  Can be used to configure which kinds of events inside the widget
  should be ignored by the editor. The default is to ignore all
  events.
  */
  ignoreEvent(t) {
    return !0;
  }
  /**
  Override the way screen coordinates for positions at/in the
  widget are found. `pos` will be the offset into the widget, and
  `side` the side of the position that is being queried—less than
  zero for before, greater than zero for after, and zero for
  directly at that position.
  */
  coordsAt(t, e, i) {
    return null;
  }
  /**
  @internal
  */
  get isHidden() {
    return !1;
  }
  /**
  @internal
  */
  get editable() {
    return !1;
  }
  /**
  This is called when the an instance of the widget is removed
  from the editor view.
  */
  destroy(t) {
  }
}
var J = /* @__PURE__ */ function(n) {
  return n[n.Text = 0] = "Text", n[n.WidgetBefore = 1] = "WidgetBefore", n[n.WidgetAfter = 2] = "WidgetAfter", n[n.WidgetRange = 3] = "WidgetRange", n;
}(J || (J = {}));
class P extends St {
  constructor(t, e, i, s) {
    super(), this.startSide = t, this.endSide = e, this.widget = i, this.spec = s;
  }
  /**
  @internal
  */
  get heightRelevant() {
    return !1;
  }
  /**
  Create a mark decoration, which influences the styling of the
  content in its range. Nested mark decorations will cause nested
  DOM elements to be created. Nesting order is determined by
  precedence of the [facet](https://codemirror.net/6/docs/ref/#view.EditorView^decorations), with
  the higher-precedence decorations creating the inner DOM nodes.
  Such elements are split on line boundaries and on the boundaries
  of lower-precedence decorations.
  */
  static mark(t) {
    return new he(t);
  }
  /**
  Create a widget decoration, which displays a DOM element at the
  given position.
  */
  static widget(t) {
    let e = Math.max(-1e4, Math.min(1e4, t.side || 0)), i = !!t.block;
    return e += i && !t.inlineOrder ? e > 0 ? 3e8 : -4e8 : e > 0 ? 1e8 : -1e8, new vt(t, e, e, i, t.widget || null, !1);
  }
  /**
  Create a replace decoration which replaces the given range with
  a widget, or simply hides it.
  */
  static replace(t) {
    let e = !!t.block, i, s;
    if (t.isBlockGap)
      i = -5e8, s = 4e8;
    else {
      let { start: r, end: o } = Gs(t, e);
      i = (r ? e ? -3e8 : -1 : 5e8) - 1, s = (o ? e ? 2e8 : 1 : -6e8) + 1;
    }
    return new vt(t, i, s, e, t.widget || null, !0);
  }
  /**
  Create a line decoration, which can add DOM attributes to the
  line starting at the given position.
  */
  static line(t) {
    return new ae(t);
  }
  /**
  Build a [`DecorationSet`](https://codemirror.net/6/docs/ref/#view.DecorationSet) from the given
  decorated range or ranges. If the ranges aren't already sorted,
  pass `true` for `sort` to make the library sort them for you.
  */
  static set(t, e = !1) {
    return T.of(t, e);
  }
  /**
  @internal
  */
  hasHeight() {
    return this.widget ? this.widget.estimatedHeight > -1 : !1;
  }
}
P.none = T.empty;
class he extends P {
  constructor(t) {
    let { start: e, end: i } = Gs(t);
    super(e ? -1 : 5e8, i ? 1 : -6e8, null, t), this.tagName = t.tagName || "span", this.attrs = t.class && t.attributes ? Li(t.attributes, { class: t.class }) : t.class ? { class: t.class } : t.attributes || Oe;
  }
  eq(t) {
    return this == t || t instanceof he && this.tagName == t.tagName && Pi(this.attrs, t.attrs);
  }
  range(t, e = t) {
    if (t >= e)
      throw new RangeError("Mark decorations may not be empty");
    return super.range(t, e);
  }
}
he.prototype.point = !1;
class ae extends P {
  constructor(t) {
    super(-2e8, -2e8, null, t);
  }
  eq(t) {
    return t instanceof ae && this.spec.class == t.spec.class && Pi(this.spec.attributes, t.spec.attributes);
  }
  range(t, e = t) {
    if (e != t)
      throw new RangeError("Line decoration ranges must be zero-length");
    return super.range(t, e);
  }
}
ae.prototype.mapMode = G.TrackBefore;
ae.prototype.point = !0;
class vt extends P {
  constructor(t, e, i, s, r, o) {
    super(e, i, r, t), this.block = s, this.isReplace = o, this.mapMode = s ? e <= 0 ? G.TrackBefore : G.TrackAfter : G.TrackDel;
  }
  // Only relevant when this.block == true
  get type() {
    return this.startSide != this.endSide ? J.WidgetRange : this.startSide <= 0 ? J.WidgetBefore : J.WidgetAfter;
  }
  get heightRelevant() {
    return this.block || !!this.widget && (this.widget.estimatedHeight >= 5 || this.widget.lineBreaks > 0);
  }
  eq(t) {
    return t instanceof vt && yr(this.widget, t.widget) && this.block == t.block && this.startSide == t.startSide && this.endSide == t.endSide;
  }
  range(t, e = t) {
    if (this.isReplace && (t > e || t == e && this.startSide > 0 && this.endSide <= 0))
      throw new RangeError("Invalid range for replacement decoration");
    if (!this.isReplace && e != t)
      throw new RangeError("Widget decorations can only have zero-length ranges");
    return super.range(t, e);
  }
}
vt.prototype.point = !0;
function Gs(n, t = !1) {
  let { inclusiveStart: e, inclusiveEnd: i } = n;
  return e == null && (e = n.inclusive), i == null && (i = n.inclusive), { start: e ?? t, end: i ?? t };
}
function yr(n, t) {
  return n == t || !!(n && t && n.compare(t));
}
function Dt(n, t, e, i = 0) {
  let s = e.length - 1;
  s >= 0 && e[s] + i >= n ? e[s] = Math.max(e[s], t) : e.push(n, t);
}
class se extends St {
  constructor(t, e, i) {
    super(), this.tagName = t, this.attributes = e, this.rank = i;
  }
  eq(t) {
    return t == this || t instanceof se && this.tagName == t.tagName && Pi(this.attributes, t.attributes);
  }
  /**
  Create a block wrapper object with the given tag name and
  attributes.
  */
  static create(t) {
    return new se(t.tagName, t.attributes || Oe, t.rank == null ? 50 : Math.max(0, Math.min(t.rank, 100)));
  }
  /**
  Create a range set from the given block wrapper ranges.
  */
  static set(t, e = !1) {
    return T.of(t, e);
  }
}
se.prototype.startSide = se.prototype.endSide = -1;
const H = (n) => n.nodeType == 1, Pt = (n) => n.nodeType == 3;
function ne(n) {
  let t;
  return n.nodeType == 11 ? t = n.getSelection ? n : n.ownerDocument : t = n, t.getSelection();
}
function pi(n, t) {
  return t ? n == t || n.contains(t.nodeType != 1 ? t.parentNode : t) : !1;
}
function Xt(n, t) {
  if (!t.anchorNode)
    return !1;
  try {
    return pi(n, t.anchorNode);
  } catch {
    return !1;
  }
}
function Jt(n) {
  return Pt(n) ? oe(n, 0, n.nodeValue.length).getClientRects() : H(n) ? n.getClientRects() : [];
}
function Qt(n, t, e, i) {
  return e ? ss(n, t, e, i, -1) || ss(n, t, e, i, 1) : !1;
}
function pt(n) {
  for (var t = 0; ; t++)
    if (n = n.previousSibling, !n)
      return t;
}
function Te(n) {
  return H(n) && /^(DIV|P|LI|UL|OL|BLOCKQUOTE|DD|DT|H\d|SECTION|PRE)$/.test(n.nodeName);
}
function ss(n, t, e, i, s) {
  for (; ; ) {
    if (n == e && t == i)
      return !0;
    if (t == (s < 0 ? 0 : ft(n))) {
      if (n.nodeName == "DIV")
        return !1;
      let r = n.parentNode;
      if (!r || !H(r))
        return !1;
      t = pt(n) + (s < 0 ? 0 : 1), n = r;
    } else if (H(n)) {
      if (n = n.childNodes[t + (s < 0 ? -1 : 0)], H(n) && (n.nodeName == "IMG" || n.nodeName == "BR" || n.contentEditable == "false"))
        return !1;
      t = s < 0 ? ft(n) : 0;
    } else
      return !1;
  }
}
function ft(n) {
  return Pt(n) ? n.nodeValue.length : n.childNodes.length;
}
function re(n, t) {
  let { left: e, right: i } = n;
  if (e == i)
    return n;
  let s = t ? e : i;
  return { left: s, right: s, top: n.top, bottom: n.bottom };
}
function br(n) {
  let t = n.visualViewport;
  return t ? {
    left: 0,
    right: t.width,
    top: 0,
    bottom: t.height
  } : {
    left: 0,
    right: n.innerWidth,
    top: 0,
    bottom: n.innerHeight
  };
}
function Xs(n, t) {
  let e = t.width / n.offsetWidth, i = t.height / n.offsetHeight;
  return (e > 0.995 && e < 1.005 || !isFinite(e) || Math.abs(t.width - n.offsetWidth) < 1) && (e = 1), (i > 0.995 && i < 1.005 || !isFinite(i) || Math.abs(t.height - n.offsetHeight) < 1) && (i = 1), { scaleX: e, scaleY: i };
}
function xr(n, t, e, i, s, r, o, l) {
  let h = n.ownerDocument, a = h.defaultView || window;
  for (let f = n, c = !1; f && !c; )
    if (H(f)) {
      let u, d = f == h.body, g = 1, p = 1, m = !0, w = !0;
      if (d)
        u = br(a);
      else {
        let M = getComputedStyle(f);
        if (/^(fixed|sticky)$/.test(M.position) && (c = !0), (f.scrollHeight <= f.clientHeight || !/auto|scroll/.test(M.overflowY)) && (w = !1), (f.scrollWidth <= f.clientWidth || !/auto|scroll/.test(M.overflowX)) && (m = !1), !m && !w) {
          f = f.assignedSlot || f.parentNode;
          continue;
        }
        let k = f.getBoundingClientRect();
        ({ scaleX: g, scaleY: p } = Xs(f, k)), u = {
          left: k.left,
          right: k.left + f.clientWidth * g,
          top: k.top,
          bottom: k.top + f.clientHeight * p
        };
      }
      let S = 0, x = 0;
      if (w) if (s == "nearest")
        t.top < u.top + o ? (x = t.top - (u.top + o), e > 0 && t.bottom > u.bottom + x && (x = t.bottom - u.bottom + o)) : t.bottom > u.bottom - o && (x = t.bottom - u.bottom + o, e < 0 && t.top - x < u.top && (x = t.top - (u.top + o)));
      else {
        let M = t.bottom - t.top, k = u.bottom - u.top;
        x = (s == "center" && M <= k ? t.top + M / 2 - k / 2 : s == "start" || s == "center" && e < 0 ? t.top - o : t.bottom - k + o) - u.top;
      }
      if (m && (i == "nearest" ? t.left < u.left + r ? (S = t.left - (u.left + r), e > 0 && t.right > u.right + S && (S = t.right - u.right + r)) : t.right > u.right - r && (S = t.right - u.right + r, e < 0 && t.left < u.left + S && (S = t.left - (u.left + r))) : S = (i == "center" ? t.left + (t.right - t.left) / 2 - (u.right - u.left) / 2 : i == "start" == l ? t.left - r : t.right - (u.right - u.left) + r) - u.left), S || x)
        if (d)
          a.scrollBy(S, x);
        else {
          let M = 0, k = 0;
          if (x) {
            let O = f.scrollTop;
            f.scrollTop += x / p, k = (f.scrollTop - O) * p;
          }
          if (S) {
            let O = f.scrollLeft;
            f.scrollLeft += S / g, M = (f.scrollLeft - O) * g;
          }
          t = {
            left: t.left - M,
            top: t.top - k,
            right: t.right - M,
            bottom: t.bottom - k
          }, M && Math.abs(M - S) < 1 && (i = "nearest"), k && Math.abs(k - x) < 1 && (s = "nearest");
        }
      if (d)
        break;
      (t.top < u.top || t.bottom > u.bottom || t.left < u.left || t.right > u.right) && (t = {
        left: Math.max(t.left, u.left),
        right: Math.min(t.right, u.right),
        top: Math.max(t.top, u.top),
        bottom: Math.min(t.bottom, u.bottom)
      }), f = f.assignedSlot || f.parentNode;
    } else if (f.nodeType == 11)
      f = f.host;
    else
      break;
}
function Js(n, t = !0) {
  let e = n.ownerDocument, i = null, s = null;
  for (let r = n.parentNode; r && !(r == e.body || (!t || i) && s); )
    if (H(r))
      !s && r.scrollHeight > r.clientHeight && /scroll|auto/.test(getComputedStyle(r).overflowY) && (s = r), t && !i && r.scrollWidth > r.clientWidth && /scroll|auto/.test(getComputedStyle(r).overflowX) && (i = r), r = r.assignedSlot || r.parentNode;
    else if (r.nodeType == 11)
      r = r.host;
    else
      break;
  return { x: i, y: s };
}
class Sr {
  constructor() {
    this.anchorNode = null, this.anchorOffset = 0, this.focusNode = null, this.focusOffset = 0;
  }
  eq(t) {
    return this.anchorNode == t.anchorNode && this.anchorOffset == t.anchorOffset && this.focusNode == t.focusNode && this.focusOffset == t.focusOffset;
  }
  setRange(t) {
    let { anchorNode: e, focusNode: i } = t;
    this.set(e, Math.min(t.anchorOffset, e ? ft(e) : 0), i, Math.min(t.focusOffset, i ? ft(i) : 0));
  }
  set(t, e, i, s) {
    this.anchorNode = t, this.anchorOffset = e, this.focusNode = i, this.focusOffset = s;
  }
}
function Qs(n) {
  let t = [];
  for (let e = n; e; e = e.nodeType == 11 ? e.host : e.parentNode)
    H(e) && t.push({ node: e, left: e.scrollLeft, top: e.scrollTop });
  return t;
}
function Zs(n, t = !0) {
  for (let { node: e, left: i, top: s } of n)
    t && e.scrollTop != s && (e.scrollTop = s), e.scrollLeft != i && (e.scrollLeft = i);
}
let yt = null;
b.safari && b.safari_version >= 26 && (yt = !1);
function _s(n) {
  if (n.setActive)
    return n.setActive();
  if (yt)
    return n.focus(yt);
  let t = Qs(n);
  n.focus(yt == null ? {
    get preventScroll() {
      return yt = { preventScroll: !0 }, !0;
    }
  } : void 0), yt || (yt = !1, Zs(t));
}
let ns;
function oe(n, t, e = t) {
  let i = ns || (ns = document.createRange());
  return i.setEnd(n, e), i.setStart(n, t), i;
}
function Bt(n, t, e, i) {
  let s = { key: t, code: t, keyCode: e, which: e, cancelable: !0 };
  i && ({ altKey: s.altKey, ctrlKey: s.ctrlKey, shiftKey: s.shiftKey, metaKey: s.metaKey } = i);
  let r = new KeyboardEvent("keydown", s);
  r.synthetic = !0, n.dispatchEvent(r);
  let o = new KeyboardEvent("keyup", s);
  return o.synthetic = !0, n.dispatchEvent(o), r.defaultPrevented || o.defaultPrevented;
}
function vr(n) {
  for (; n; ) {
    if (n && (n.nodeType == 9 || n.nodeType == 11 && n.host))
      return n;
    n = n.assignedSlot || n.parentNode;
  }
  return null;
}
function kr(n, t) {
  let e = t.focusNode, i = t.focusOffset;
  if (!e || t.anchorNode != e || t.anchorOffset != i)
    return !1;
  for (i = Math.min(i, ft(e)); ; )
    if (i) {
      if (!H(e))
        return !1;
      let s = e.childNodes[i - 1];
      s.contentEditable == "false" ? i-- : (e = s, i = ft(e));
    } else {
      if (e == n)
        return !0;
      i = pt(e), e = e.parentNode;
    }
}
function tn(n) {
  return n instanceof Window ? n.pageYOffset > Math.max(0, n.document.documentElement.scrollHeight - n.innerHeight - 4) : n.scrollTop > Math.max(1, n.scrollHeight - n.clientHeight - 4);
}
function en(n, t) {
  for (let e = n, i = t; ; ) {
    if (Pt(e) && i > 0)
      return { node: e, offset: i };
    if (H(e) && i > 0) {
      if (e.contentEditable == "false")
        return null;
      e = e.childNodes[i - 1], i = ft(e);
    } else if (e.parentNode && !Te(e))
      i = pt(e), e = e.parentNode;
    else
      return null;
  }
}
function sn(n, t) {
  for (let e = n, i = t; ; ) {
    if (Pt(e) && i < e.nodeValue.length)
      return { node: e, offset: i };
    if (H(e) && i < e.childNodes.length) {
      if (e.contentEditable == "false")
        return null;
      e = e.childNodes[i], i = 0;
    } else if (e.parentNode && !Te(e))
      i = pt(e) + 1, e = e.parentNode;
    else
      return null;
  }
}
class Z {
  constructor(t, e, i = !0) {
    this.node = t, this.offset = e, this.precise = i;
  }
  static before(t, e) {
    return new Z(t.parentNode, pt(t), e);
  }
  static after(t, e) {
    return new Z(t.parentNode, pt(t) + 1, e);
  }
}
var N = /* @__PURE__ */ function(n) {
  return n[n.LTR = 0] = "LTR", n[n.RTL = 1] = "RTL", n;
}(N || (N = {}));
const It = N.LTR, Ii = N.RTL;
function nn(n) {
  let t = [];
  for (let e = 0; e < n.length; e++)
    t.push(1 << +n[e]);
  return t;
}
const Cr = /* @__PURE__ */ nn("88888888888888888888888888888888888666888888787833333333337888888000000000000000000000000008888880000000000000000000000000088888888888888888888888888888888888887866668888088888663380888308888800000000000000000000000800000000000000000000000000000008"), Ar = /* @__PURE__ */ nn("4444448826627288999999999992222222222222222222222222222222222222222222222229999999999999999999994444444444644222822222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222222999999949999999229989999223333333333"), mi = /* @__PURE__ */ Object.create(null), tt = [];
for (let n of ["()", "[]", "{}"]) {
  let t = /* @__PURE__ */ n.charCodeAt(0), e = /* @__PURE__ */ n.charCodeAt(1);
  mi[t] = e, mi[e] = -t;
}
function rn(n) {
  return n <= 247 ? Cr[n] : 1424 <= n && n <= 1524 ? 2 : 1536 <= n && n <= 1785 ? Ar[n - 1536] : 1774 <= n && n <= 2220 ? 4 : 8192 <= n && n <= 8204 ? 256 : 64336 <= n && n <= 65023 ? 4 : 1;
}
const Mr = /[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac\ufb50-\ufdff]/;
class nt {
  /**
  The direction of this span.
  */
  get dir() {
    return this.level % 2 ? Ii : It;
  }
  /**
  @internal
  */
  constructor(t, e, i) {
    this.from = t, this.to = e, this.level = i;
  }
  /**
  @internal
  */
  side(t, e) {
    return this.dir == e == t ? this.to : this.from;
  }
  /**
  @internal
  */
  forward(t, e) {
    return t == (this.dir == e);
  }
  /**
  @internal
  */
  static find(t, e, i, s) {
    let r = -1;
    for (let o = 0; o < t.length; o++) {
      let l = t[o];
      if (l.from <= e && l.to >= e) {
        if (l.level == i)
          return o;
        (r < 0 || (s != 0 ? s < 0 ? l.from < e : l.to > e : t[r].level > l.level)) && (r = o);
      }
    }
    if (r < 0)
      throw new RangeError("Index out of range");
    return r;
  }
}
function on(n, t) {
  if (n.length != t.length)
    return !1;
  for (let e = 0; e < n.length; e++) {
    let i = n[e], s = t[e];
    if (i.from != s.from || i.to != s.to || i.direction != s.direction || !on(i.inner, s.inner))
      return !1;
  }
  return !0;
}
const D = [];
function Or(n, t, e, i, s) {
  for (let r = 0; r <= i.length; r++) {
    let o = r ? i[r - 1].to : t, l = r < i.length ? i[r].from : e, h = r ? 256 : s;
    for (let a = o, f = h, c = h; a < l; a++) {
      let u = rn(n.charCodeAt(a));
      u == 512 ? u = f : u == 8 && c == 4 && (u = 16), D[a] = u == 4 ? 2 : u, u & 7 && (c = u), f = u;
    }
    for (let a = o, f = h, c = h; a < l; a++) {
      let u = D[a];
      if (u == 128)
        a < l - 1 && f == D[a + 1] && f & 24 ? u = D[a] = f : D[a] = 256;
      else if (u == 64) {
        let d = a + 1;
        for (; d < l && D[d] == 64; )
          d++;
        let g = a && f == 8 || d < e && D[d] == 8 ? c == 1 ? 1 : 8 : 256;
        for (let p = a; p < d; p++)
          D[p] = g;
        a = d - 1;
      } else u == 8 && c == 1 && (D[a] = 1);
      f = u, u & 7 && (c = u);
    }
  }
}
function Tr(n, t, e, i, s) {
  let r = s == 1 ? 2 : 1;
  for (let o = 0, l = 0, h = 0; o <= i.length; o++) {
    let a = o ? i[o - 1].to : t, f = o < i.length ? i[o].from : e;
    for (let c = a, u, d, g; c < f; c++)
      if (d = mi[u = n.charCodeAt(c)])
        if (d < 0) {
          for (let p = l - 3; p >= 0; p -= 3)
            if (tt[p + 1] == -d) {
              let m = tt[p + 2], w = m & 2 ? s : m & 4 ? m & 1 ? r : s : 0;
              w && (D[c] = D[tt[p]] = w), l = p;
              break;
            }
        } else {
          if (tt.length == 189)
            break;
          tt[l++] = c, tt[l++] = u, tt[l++] = h;
        }
      else if ((g = D[c]) == 2 || g == 1) {
        let p = g == s;
        h = p ? 0 : 1;
        for (let m = l - 3; m >= 0; m -= 3) {
          let w = tt[m + 2];
          if (w & 2)
            break;
          if (p)
            tt[m + 2] |= 2;
          else {
            if (w & 4)
              break;
            tt[m + 2] |= 4;
          }
        }
      }
  }
}
function Dr(n, t, e, i) {
  for (let s = 0, r = i; s <= e.length; s++) {
    let o = s ? e[s - 1].to : n, l = s < e.length ? e[s].from : t;
    for (let h = o; h < l; ) {
      let a = D[h];
      if (a == 256) {
        let f = h + 1;
        for (; ; )
          if (f == l) {
            if (s == e.length)
              break;
            f = e[s++].to, l = s < e.length ? e[s].from : t;
          } else if (D[f] == 256)
            f++;
          else
            break;
        let c = r == 1, u = (f < t ? D[f] : i) == 1, d = c == u ? c ? 1 : 2 : i;
        for (let g = f, p = s, m = p ? e[p - 1].to : n; g > h; )
          g == m && (g = e[--p].from, m = p ? e[p - 1].to : n), D[--g] = d;
        h = f;
      } else
        r = a, h++;
    }
  }
}
function wi(n, t, e, i, s, r, o) {
  let l = i % 2 ? 2 : 1;
  if (i % 2 == s % 2)
    for (let h = t, a = 0; h < e; ) {
      let f = !0, c = !1;
      if (a == r.length || h < r[a].from) {
        let p = D[h];
        p != l && (f = !1, c = p == 16);
      }
      let u = !f && l == 1 ? [] : null, d = f ? i : i + 1, g = h;
      t: for (; ; )
        if (a < r.length && g == r[a].from) {
          if (c)
            break t;
          let p = r[a];
          if (!f)
            for (let m = p.to, w = a + 1; ; ) {
              if (m == e)
                break t;
              if (w < r.length && r[w].from == m)
                m = r[w++].to;
              else {
                if (D[m] == l)
                  break t;
                break;
              }
            }
          if (a++, u)
            u.push(p);
          else {
            p.from > h && o.push(new nt(h, p.from, d));
            let m = p.direction == It != !(d % 2);
            yi(n, m ? i + 1 : i, s, p.inner, p.from, p.to, o), h = p.to;
          }
          g = p.to;
        } else {
          if (g == e || (f ? D[g] != l : D[g] == l))
            break;
          g++;
        }
      u ? wi(n, h, g, i + 1, s, u, o) : h < g && o.push(new nt(h, g, d)), h = g;
    }
  else
    for (let h = e, a = r.length; h > t; ) {
      let f = !0, c = !1;
      if (!a || h > r[a - 1].to) {
        let p = D[h - 1];
        p != l && (f = !1, c = p == 16);
      }
      let u = !f && l == 1 ? [] : null, d = f ? i : i + 1, g = h;
      t: for (; ; )
        if (a && g == r[a - 1].to) {
          if (c)
            break t;
          let p = r[--a];
          if (!f)
            for (let m = p.from, w = a; ; ) {
              if (m == t)
                break t;
              if (w && r[w - 1].to == m)
                m = r[--w].from;
              else {
                if (D[m - 1] == l)
                  break t;
                break;
              }
            }
          if (u)
            u.push(p);
          else {
            p.to < h && o.push(new nt(p.to, h, d));
            let m = p.direction == It != !(d % 2);
            yi(n, m ? i + 1 : i, s, p.inner, p.from, p.to, o), h = p.from;
          }
          g = p.from;
        } else {
          if (g == t || (f ? D[g - 1] != l : D[g - 1] == l))
            break;
          g--;
        }
      u ? wi(n, g, h, i + 1, s, u, o) : g < h && o.push(new nt(g, h, d)), h = g;
    }
}
function yi(n, t, e, i, s, r, o) {
  let l = t % 2 ? 2 : 1;
  Or(n, s, r, i, l), Tr(n, s, r, i, l), Dr(s, r, i, l), wi(n, s, r, t, e, i, o);
}
function Br(n, t, e) {
  if (!n)
    return [new nt(0, 0, t == Ii ? 1 : 0)];
  if (t == It && !e.length && !Mr.test(n))
    return ln(n.length);
  if (e.length)
    for (; n.length > D.length; )
      D[D.length] = 256;
  let i = [], s = t == It ? 0 : 1;
  return yi(n, s, s, e, 0, n.length, i), i;
}
function ln(n) {
  return [new nt(0, n, 0)];
}
let hn = "";
function Rr(n, t, e, i, s) {
  var r;
  if (!n.length)
    return null;
  let o = i.head - n.from, l;
  if (i.head == n.from && i.assoc < 0) {
    if (!s)
      return null;
    o = t[l = 0].side(!1, e);
  } else if (i.head == n.to && i.assoc > 0) {
    if (s)
      return null;
    o = t[l = t.length - 1].side(!0, e);
  } else
    l = nt.find(t, o, (r = i.bidiLevel) !== null && r !== void 0 ? r : -1, i.assoc);
  let h = t[l], a = h.side(s, e);
  if (o == a) {
    let u = l += s ? 1 : -1;
    if (u < 0 || u >= t.length)
      return null;
    h = t[l = u], o = h.side(!s, e), a = h.side(s, e);
  }
  let f = st(n.text, o, h.forward(s, e));
  (f < h.from || f > h.to) && (f = a), hn = n.text.slice(Math.min(o, f), Math.max(o, f));
  let c = l == (s ? t.length - 1 : 0) ? null : t[l + (s ? 1 : -1)];
  if (f == a) {
    if (!c)
      return s ? y.cursor(n.to, 1) : y.cursor(n.from, -1);
    if (c.level + (s ? 0 : 1) < h.level)
      return y.cursor(c.side(!s, e) + n.from, c.forward(s, e) ? 1 : -1, c.level);
  }
  return y.cursor(f + n.from, h.forward(s, e) ? -1 : 1, h.level);
}
function Er(n, t, e) {
  for (let i = t; i < e; i++) {
    let s = rn(n.charCodeAt(i));
    if (s == 1)
      return It;
    if (s == 2 || s == 4)
      return Ii;
  }
}
const an = /* @__PURE__ */ v.define(), fn = /* @__PURE__ */ v.define(), cn = /* @__PURE__ */ v.define(), un = /* @__PURE__ */ v.define(), bi = /* @__PURE__ */ v.define(), dn = /* @__PURE__ */ v.define(), gn = /* @__PURE__ */ v.define(), Wi = /* @__PURE__ */ v.define(), Ni = /* @__PURE__ */ v.define(), pn = /* @__PURE__ */ v.define({
  combine: (n) => n.some((t) => t)
}), Lr = /* @__PURE__ */ v.define({
  combine: (n) => n.some((t) => t)
}), mn = /* @__PURE__ */ v.define();
class Rt {
  constructor(t, e, i, s, r, o = !1) {
    this.range = t, this.y = e, this.x = i, this.yMargin = s, this.xMargin = r, this.isSnapshot = o;
  }
  map(t) {
    return t.empty ? this : new Rt(this.range.map(t), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
  clip(t) {
    return this.range.to <= t.doc.length ? this : new Rt(y.cursor(t.doc.length), this.y, this.x, this.yMargin, this.xMargin, this.isSnapshot);
  }
}
const ge = /* @__PURE__ */ I.define({ map: (n, t) => n.map(t) }), wn = /* @__PURE__ */ I.define();
function lt(n, t, e) {
  let i = n.facet(un);
  i.length ? i[0](t) : window.onerror && window.onerror(String(t), e, void 0, void 0, t) || (e ? console.error(e + ":", t) : console.error(t));
}
const rt = /* @__PURE__ */ v.define({ combine: (n) => n.length ? n[0] : !0 });
let Pr = 0;
const Ot = /* @__PURE__ */ v.define({
  combine(n) {
    return n.filter((t, e) => {
      for (let i = 0; i < e; i++)
        if (n[i].plugin == t.plugin)
          return !1;
      return !0;
    });
  }
});
class mt {
  constructor(t, e, i, s, r) {
    this.id = t, this.create = e, this.domEventHandlers = i, this.domEventObservers = s, this.baseExtensions = r(this), this.extension = this.baseExtensions.concat(Ot.of({ plugin: this, arg: void 0 }));
  }
  /**
  Create an extension for this plugin with the given argument.
  */
  of(t) {
    return this.baseExtensions.concat(Ot.of({ plugin: this, arg: t }));
  }
  /**
  Define a plugin from a constructor function that creates the
  plugin's value, given an editor view.
  */
  static define(t, e) {
    const { eventHandlers: i, eventObservers: s, provide: r, decorations: o } = e || {};
    return new mt(Pr++, t, i, s, (l) => {
      let h = [];
      return o && h.push(Ne.of((a) => {
        let f = a.plugin(l);
        return f ? o(f) : P.none;
      })), r && h.push(r(l)), h;
    });
  }
  /**
  Create a plugin for a class whose constructor takes a single
  editor view as argument.
  */
  static fromClass(t, e) {
    return mt.define((i, s) => new t(i, s), e);
  }
}
class je {
  constructor(t) {
    this.spec = t, this.mustUpdate = null, this.value = null;
  }
  get plugin() {
    return this.spec && this.spec.plugin;
  }
  update(t) {
    if (this.value) {
      if (this.mustUpdate) {
        let e = this.mustUpdate;
        if (this.mustUpdate = null, this.value.update)
          try {
            this.value.update(e);
          } catch (i) {
            if (lt(e.state, i, "CodeMirror plugin crashed"), this.value.destroy)
              try {
                this.value.destroy();
              } catch {
              }
            this.deactivate();
          }
      }
    } else if (this.spec)
      try {
        this.value = this.spec.plugin.create(t, this.spec.arg);
      } catch (e) {
        lt(t.state, e, "CodeMirror plugin crashed"), this.deactivate();
      }
    return this;
  }
  destroy(t) {
    var e;
    if (!((e = this.value) === null || e === void 0) && e.destroy)
      try {
        this.value.destroy();
      } catch (i) {
        lt(t.state, i, "CodeMirror plugin crashed");
      }
  }
  deactivate() {
    this.spec = this.value = null;
  }
}
const yn = /* @__PURE__ */ v.define(), Hi = /* @__PURE__ */ v.define(), Ne = /* @__PURE__ */ v.define(), bn = /* @__PURE__ */ v.define(), Fi = /* @__PURE__ */ v.define(), fe = /* @__PURE__ */ v.define(), xn = /* @__PURE__ */ v.define();
function rs(n, t) {
  let e = n.state.facet(xn);
  if (!e.length)
    return e;
  let i = e.map((r) => r instanceof Function ? r(n) : r), s = [];
  return T.spans(i, t.from, t.to, {
    point() {
    },
    span(r, o, l, h) {
      let a = r - t.from, f = o - t.from, c = s;
      for (let u = l.length - 1; u >= 0; u--, h--) {
        let d = l[u].spec.bidiIsolate, g;
        if (h > 0 && c.length && (g = c[c.length - 1]).to == a && g.direction == d)
          g.to = f, c = g.inner;
        else {
          let p = { from: a, to: f, direction: d, inner: [] };
          c.push(p), c = p.inner;
        }
      }
    }
  }), Sn(t.text, s);
}
function Sn(n, t) {
  for (let e of t) {
    if (e.direction == null) {
      for (let i = e.from, s = 0; i < e.to; s++) {
        let r = s < e.inner.length ? e.inner[s] : null, o = Er(n, i, r ? r.from : e.to);
        if (o) {
          e.direction = o;
          break;
        }
        if (!r)
          break;
        i = r.to;
      }
      e.direction == null && (e.direction = N.LTR);
    }
    Sn(n, e.inner);
  }
  return t;
}
const vn = /* @__PURE__ */ v.define();
function kn(n) {
  let t = 0, e = 0, i = 0, s = 0;
  for (let r of n.state.facet(vn)) {
    let o = r(n);
    o && (o.left != null && (t = Math.max(t, o.left)), o.right != null && (e = Math.max(e, o.right)), o.top != null && (i = Math.max(i, o.top)), o.bottom != null && (s = Math.max(s, o.bottom)));
  }
  return { left: t, right: e, top: i, bottom: s };
}
const qt = /* @__PURE__ */ v.define();
class X {
  constructor(t, e, i, s) {
    this.fromA = t, this.toA = e, this.fromB = i, this.toB = s;
  }
  join(t) {
    return new X(Math.min(this.fromA, t.fromA), Math.max(this.toA, t.toA), Math.min(this.fromB, t.fromB), Math.max(this.toB, t.toB));
  }
  addToSet(t) {
    let e = t.length, i = this;
    for (; e > 0; e--) {
      let s = t[e - 1];
      if (!(s.fromA > i.toA)) {
        if (s.toA < i.fromA)
          break;
        i = i.join(s), t.splice(e - 1, 1);
      }
    }
    return t.splice(e, 0, i), t;
  }
  // Extend a set to cover all the content in `ranges`, which is a
  // flat array with each pair of numbers representing fromB/toB
  // positions. These pairs are generated in unchanged ranges, so the
  // offset between doc A and doc B is the same for their start and
  // end points.
  static extendWithRanges(t, e) {
    if (e.length == 0)
      return t;
    let i = [];
    for (let s = 0, r = 0, o = 0; ; ) {
      let l = s < t.length ? t[s].fromB : 1e9, h = r < e.length ? e[r] : 1e9, a = Math.min(l, h);
      if (a == 1e9)
        break;
      let f = a + o, c = a, u = f;
      for (; ; )
        if (r < e.length && e[r] <= c) {
          let d = e[r + 1];
          r += 2, c = Math.max(c, d);
          for (let g = s; g < t.length && t[g].fromB <= c; g++)
            o = t[g].toA - t[g].toB;
          u = Math.max(u, d + o);
        } else if (s < t.length && t[s].fromB <= c) {
          let d = t[s++];
          c = Math.max(c, d.toB), u = Math.max(u, d.toA), o = d.toA - d.toB;
        } else
          break;
      i.push(new X(f, u, a, c));
    }
    return i;
  }
}
class De {
  constructor(t, e, i) {
    this.view = t, this.state = e, this.transactions = i, this.flags = 0, this.startState = t.state, this.changes = W.empty(this.startState.doc.length);
    for (let r of i)
      this.changes = this.changes.compose(r.changes);
    let s = [];
    this.changes.iterChangedRanges((r, o, l, h) => s.push(new X(r, o, l, h))), this.changedRanges = s;
  }
  /**
  @internal
  */
  static create(t, e, i) {
    return new De(t, e, i);
  }
  /**
  Tells you whether the [viewport](https://codemirror.net/6/docs/ref/#view.EditorView.viewport) or
  [visible ranges](https://codemirror.net/6/docs/ref/#view.EditorView.visibleRanges) changed in this
  update.
  */
  get viewportChanged() {
    return (this.flags & 4) > 0;
  }
  /**
  Returns true when
  [`viewportChanged`](https://codemirror.net/6/docs/ref/#view.ViewUpdate.viewportChanged) is true
  and the viewport change is not just the result of mapping it in
  response to document changes.
  */
  get viewportMoved() {
    return (this.flags & 8) > 0;
  }
  /**
  Indicates whether the height of a block element in the editor
  changed in this update.
  */
  get heightChanged() {
    return (this.flags & 2) > 0;
  }
  /**
  Returns true when the document was modified or the size of the
  editor, or elements within the editor, changed.
  */
  get geometryChanged() {
    return this.docChanged || (this.flags & 18) > 0;
  }
  /**
  True when this update indicates a focus change.
  */
  get focusChanged() {
    return (this.flags & 1) > 0;
  }
  /**
  Whether the document changed in this update.
  */
  get docChanged() {
    return !this.changes.empty;
  }
  /**
  Whether the selection was explicitly set in this update.
  */
  get selectionSet() {
    return this.transactions.some((t) => t.selection);
  }
  /**
  @internal
  */
  get empty() {
    return this.flags == 0 && this.transactions.length == 0;
  }
}
const Ir = [];
class E {
  constructor(t, e, i = 0) {
    this.dom = t, this.length = e, this.flags = i, this.parent = null, t.cmTile = this;
  }
  get breakAfter() {
    return this.flags & 1;
  }
  get children() {
    return Ir;
  }
  isWidget() {
    return !1;
  }
  get isHidden() {
    return !1;
  }
  isComposite() {
    return !1;
  }
  isLine() {
    return !1;
  }
  isText() {
    return !1;
  }
  isBlock() {
    return !1;
  }
  get domAttrs() {
    return null;
  }
  sync(t) {
    if (this.flags |= 2, this.flags & 4) {
      this.flags &= -5;
      let e = this.domAttrs;
      e && mr(this.dom, e);
    }
  }
  toString() {
    return this.constructor.name + (this.children.length ? `(${this.children})` : "") + (this.breakAfter ? "#" : "");
  }
  destroy() {
    this.parent = null;
  }
  setDOM(t) {
    this.dom = t, t.cmTile = this;
  }
  get posAtStart() {
    return this.parent ? this.parent.posBefore(this) : 0;
  }
  get posAtEnd() {
    return this.posAtStart + this.length;
  }
  posBefore(t, e = this.posAtStart) {
    let i = e;
    for (let s of this.children) {
      if (s == t)
        return i;
      i += s.length + s.breakAfter;
    }
    throw new RangeError("Invalid child in posBefore");
  }
  posAfter(t) {
    return this.posBefore(t) + t.length;
  }
  covers(t) {
    return !0;
  }
  coordsIn(t, e, i) {
    return null;
  }
  domPosFor(t, e) {
    let i = pt(this.dom), s = this.length ? t > 0 : e > 0;
    return new Z(this.parent.dom, i + (s ? 1 : 0), t == 0 || t == this.length);
  }
  markDirty(t) {
    this.flags &= -3, t && (this.flags |= 4), this.parent && this.parent.flags & 2 && this.parent.markDirty(!1);
  }
  get overrideDOMText() {
    return null;
  }
  get root() {
    for (let t = this; t; t = t.parent)
      if (t instanceof Fe)
        return t;
    return null;
  }
  static get(t) {
    return t.cmTile;
  }
}
class He extends E {
  constructor(t) {
    super(t, 0), this._children = [];
  }
  isComposite() {
    return !0;
  }
  get children() {
    return this._children;
  }
  get lastChild() {
    return this.children.length ? this.children[this.children.length - 1] : null;
  }
  append(t) {
    this.children.push(t), t.parent = this;
  }
  sync(t) {
    if (this.flags & 2)
      return;
    super.sync(t);
    let e = this.dom, i = null, s, r = (t == null ? void 0 : t.node) == e ? t : null, o = 0;
    for (let l of this.children) {
      if (l.sync(t), o += l.length + l.breakAfter, s = i ? i.nextSibling : e.firstChild, r && s != l.dom && (r.written = !0), l.dom.parentNode == e)
        for (; s && s != l.dom; )
          s = os(s);
      else
        e.insertBefore(l.dom, s);
      i = l.dom;
    }
    for (s = i ? i.nextSibling : e.firstChild, r && s && (r.written = !0); s; )
      s = os(s);
    this.length = o;
  }
}
function os(n) {
  let t = n.nextSibling;
  return n.parentNode.removeChild(n), t;
}
class Fe extends He {
  constructor(t, e) {
    super(e), this.view = t;
  }
  owns(t) {
    for (; t; t = t.parent)
      if (t == this)
        return !0;
    return !1;
  }
  isBlock() {
    return !0;
  }
  nearest(t) {
    for (; ; ) {
      if (!t)
        return null;
      let e = E.get(t);
      if (e && this.owns(e))
        return e;
      t = t.parentNode;
    }
  }
  blockTiles(t) {
    for (let e = [], i = this, s = 0, r = 0; ; )
      if (s == i.children.length) {
        if (!e.length)
          return;
        i = i.parent, i.breakAfter && r++, s = e.pop();
      } else {
        let o = i.children[s++];
        if (o instanceof at)
          e.push(s), i = o, s = 0;
        else {
          let l = r + o.length, h = t(o, r);
          if (h !== void 0)
            return h;
          r = l + o.breakAfter;
        }
      }
  }
  // Find the block at the given position. If side < -1, make sure to
  // stay before block widgets at that position, if side > 1, after
  // such widgets (used for selection drawing, which needs to be able
  // to get coordinates for positions that aren't valid cursor positions).
  resolveBlock(t, e) {
    let i, s = -1, r, o = -1;
    if (this.blockTiles((l, h) => {
      let a = h + l.length;
      if (t >= h && t <= a) {
        if (l.isWidget() && e >= -1 && e <= 1) {
          if (l.flags & 32)
            return !0;
          l.flags & 16 && (i = void 0);
        }
        (h < t || t == a && (e < -1 ? l.length : l.covers(1))) && (!i || !l.isWidget() && i.isWidget()) && (i = l, s = t - h), (a > t || t == h && (e > 1 ? l.length : l.covers(-1))) && (!r || !l.isWidget() && r.isWidget()) && (r = l, o = t - h);
      }
    }), !i && !r)
      throw new Error("No tile at position " + t);
    return i && e < 0 || !r ? { tile: i, offset: s } : { tile: r, offset: o };
  }
}
class at extends He {
  constructor(t, e) {
    super(t), this.wrapper = e;
  }
  isBlock() {
    return !0;
  }
  covers(t) {
    return this.children.length ? t < 0 ? this.children[0].covers(-1) : this.lastChild.covers(1) : !1;
  }
  get domAttrs() {
    return this.wrapper.attributes;
  }
  static of(t, e) {
    let i = new at(e || document.createElement(t.tagName), t);
    return e || (i.flags |= 4), i;
  }
}
class Wt extends He {
  constructor(t, e) {
    super(t), this.attrs = e;
  }
  isLine() {
    return !0;
  }
  static start(t, e, i) {
    let s = new Wt(e || document.createElement("div"), t);
    return (!e || !i) && (s.flags |= 4), s;
  }
  get domAttrs() {
    return this.attrs;
  }
  // Find the tile associated with a given position in this line.
  // Side -2/2 is handled specially, in that it allows the position
  // returned to be before (-2) or after (2) widgets that would always
  // be after/before a cursor position.
  resolveInline(t, e, i = !1) {
    let s = null, r = -1, o = null, l = -1;
    function h(f, c) {
      for (let u = 0, d = 0; u < f.children.length && d <= c; u++) {
        let g = f.children[u], p = d + g.length;
        p >= c && (g.isComposite() ? h(g, c - d) : (!o || i && o.isHidden && (e > 0 && !(o.flags & 32) || i && Nr(o, g))) && (p > c || g.flags & 32 && e <= 1) ? (o = g, l = c - d) : (d < c || g.flags & 16 && !(i && g.isHidden) && e >= -1) && (s = g, r = c - d)), d = p;
      }
    }
    h(this, t);
    let a = (e < 0 ? s : o) || s || o;
    return a ? { tile: a, offset: a == s ? r : l } : null;
  }
  coordsIn(t, e, i) {
    let s = this.resolveInline(t, e, !0);
    return s ? s.tile.coordsIn(Math.max(0, s.offset), e, i) : Wr(this);
  }
  domIn(t, e) {
    let i = this.resolveInline(t, e);
    if (i) {
      let { tile: s, offset: r } = i;
      if (this.dom.contains(s.dom))
        return s.isText() ? new Z(s.dom, Math.min(s.dom.nodeValue.length, r)) : s.domPosFor(r, s.flags & 16 ? 1 : s.flags & 32 ? -1 : e);
      let o = i.tile.parent, l = !1;
      for (let h of o.children) {
        if (l)
          return new Z(h.dom, 0);
        h == i.tile && (l = !0);
      }
    }
    return new Z(this.dom, 0);
  }
}
function Wr(n) {
  let t = n.dom.lastChild;
  if (!t)
    return n.dom.getBoundingClientRect();
  let e = Jt(t);
  return e[e.length - 1] || null;
}
function Nr(n, t) {
  let e = n.coordsIn(0, 1), i = t.coordsIn(0, 1);
  return e && i && i.top < e.bottom;
}
class Y extends He {
  constructor(t, e) {
    super(t), this.mark = e;
  }
  get domAttrs() {
    return this.mark.attrs;
  }
  static of(t, e) {
    let i = new Y(e || document.createElement(t.tagName), t);
    return e || (i.flags |= 4), i;
  }
}
class xt extends E {
  constructor(t, e) {
    super(t, e.length), this.text = e;
  }
  sync(t) {
    this.flags & 2 || (super.sync(t), this.dom.nodeValue != this.text && (t && t.node == this.dom && (t.written = !0), this.dom.nodeValue = this.text));
  }
  isText() {
    return !0;
  }
  toString() {
    return JSON.stringify(this.text);
  }
  coordsIn(t, e, i) {
    let s = this.dom.nodeValue.length;
    t > s && (t = s);
    let r = t, o = t, l = 0;
    t == 0 && e < 0 || t == s && e >= 0 ? b.chrome || b.gecko || (t ? (r--, l = 1) : o < s && (o++, l = -1)) : e < 0 ? r-- : o < s && o++;
    let h = oe(this.dom, r, o).getClientRects();
    if (!h.length)
      return null;
    let a = h[(l ? l < 0 : e >= 0) ? 0 : h.length - 1];
    return b.safari && !l && a.width == 0 && (a = Array.prototype.find.call(h, (f) => f.width) || a), i == null ? a : re(a, (l ? l > 0 : e < 0) == i);
  }
  static of(t, e) {
    let i = new xt(e || document.createTextNode(t), t);
    return e || (i.flags |= 2), i;
  }
}
class kt extends E {
  constructor(t, e, i, s) {
    super(t, e, s), this.widget = i;
  }
  isWidget() {
    return !0;
  }
  get isHidden() {
    return this.widget.isHidden;
  }
  covers(t) {
    return this.flags & 48 ? !1 : (this.flags & (t < 0 ? 64 : 128)) > 0;
  }
  coordsIn(t, e) {
    return this.coordsInWidget(t, e, !1);
  }
  coordsInWidget(t, e, i) {
    let s = this.widget.coordsAt(this.dom, t, e);
    if (s)
      return s;
    if (i)
      return re(this.dom.getBoundingClientRect(), this.length ? t == 0 : e <= 0);
    {
      let r = this.dom.getClientRects(), o = null;
      if (!r.length)
        return null;
      let l = this.flags & 16 ? !0 : this.flags & 32 ? !1 : t > 0;
      for (let h = l ? r.length - 1 : 0; o = r[h], !(t > 0 ? h == 0 : h == r.length - 1 || o.top < o.bottom); h += l ? -1 : 1)
        ;
      return re(o, !l);
    }
  }
  get overrideDOMText() {
    if (!this.length)
      return A.empty;
    let { root: t } = this;
    if (!t)
      return A.empty;
    let e = this.posAtStart;
    return t.view.state.doc.slice(e, e + this.length);
  }
  destroy() {
    super.destroy(), this.widget.destroy(this.dom);
  }
  static of(t, e, i, s, r) {
    return r || (r = t.toDOM(e), t.editable || (r.contentEditable = "false")), new kt(r, i, t, s);
  }
}
class Be extends E {
  constructor(t) {
    let e = document.createElement("img");
    e.className = "cm-widgetBuffer", e.setAttribute("aria-hidden", "true"), super(e, 0, t);
  }
  get isHidden() {
    return !0;
  }
  get overrideDOMText() {
    return A.empty;
  }
  coordsIn(t, e, i) {
    let s = this.dom.getBoundingClientRect();
    return i == null ? s : re(s, e > 0 == i);
  }
}
class Hr {
  constructor(t) {
    this.index = 0, this.beforeBreak = !1, this.parents = [], this.tile = t;
  }
  // Advance by the given distance. If side is -1, stop leaving or
  // entering tiles, or skipping zero-length tiles, once the distance
  // has been traversed. When side is 1, leave, enter, or skip
  // everything at the end position.
  advance(t, e, i) {
    let { tile: s, index: r, beforeBreak: o, parents: l } = this;
    for (; t || e > 0; )
      if (s.isComposite())
        if (o) {
          if (!t)
            break;
          i && i.break(), t--, o = !1;
        } else if (r == s.children.length) {
          if (!t && !l.length)
            break;
          i && i.leave(s), o = !!s.breakAfter, { tile: s, index: r } = l.pop(), r++;
        } else {
          let h = s.children[r], a = h.breakAfter;
          (e > 0 ? h.length <= t : h.length < t) && (!i || i.skip(h, 0, h.length) !== !1 || !h.isComposite) ? (o = !!a, r++, t -= h.length) : (l.push({ tile: s, index: r }), s = h, r = 0, i && h.isComposite() && i.enter(h));
        }
      else {
        let h = s.length;
        if (r < h && t) {
          let a = Math.min(t, h - r);
          i && i.skip(s, r, r + a), t -= a, r += a;
        }
        if (r == h)
          o = !!s.breakAfter, { tile: s, index: r } = l.pop(), r++;
        else if (!t)
          break;
      }
    return this.tile = s, this.index = r, this.beforeBreak = o, this;
  }
  get root() {
    return this.parents.length ? this.parents[0].tile : this.tile;
  }
}
class Fr {
  constructor(t, e, i, s) {
    this.from = t, this.to = e, this.wrapper = i, this.rank = s;
  }
}
class Vr {
  constructor(t, e, i) {
    this.cache = t, this.root = e, this.blockWrappers = i, this.curLine = null, this.lastBlock = null, this.afterWidget = null, this.pos = 0, this.wrappers = [], this.wrapperPos = 0;
  }
  addText(t, e, i, s) {
    var r;
    this.flushBuffer();
    let o = this.ensureMarks(e, i), l = o.lastChild;
    if (l && l.isText() && !(l.flags & 8) && l.length + t.length < 512) {
      this.cache.reused.set(
        l,
        2
        /* Reused.DOM */
      );
      let h = o.children[o.children.length - 1] = new xt(l.dom, l.text + t);
      h.parent = o;
    } else
      o.append(s || xt.of(t, (r = this.cache.find(xt)) === null || r === void 0 ? void 0 : r.dom));
    this.pos += t.length, this.afterWidget = null;
  }
  addComposition(t, e) {
    let i = this.curLine;
    i.dom != e.line.dom && (i.setDOM(this.cache.reused.has(e.line) ? Ye(e.line.dom) : e.line.dom), this.cache.reused.set(
      e.line,
      2
      /* Reused.DOM */
    ));
    let s = i;
    for (let l = e.marks.length - 1; l >= 0; l--) {
      let h = e.marks[l], a = s.lastChild;
      if (a instanceof Y && a.mark.eq(h.mark))
        a.dom != h.dom && a.setDOM(Ye(h.dom)), s = a;
      else {
        let { dom: f } = h;
        this.cache.reused.get(h) && E.get(h.dom) && (f = Ye(h.dom));
        let c = Y.of(h.mark, f);
        s.append(c), s = c;
      }
      this.cache.reused.set(
        h,
        2
        /* Reused.DOM */
      );
    }
    let r = E.get(t.text);
    r && this.cache.reused.set(
      r,
      2
      /* Reused.DOM */
    );
    let o = new xt(t.text, t.text.nodeValue);
    o.flags |= 8, this.pos = t.range.toB, s.append(o);
  }
  addInlineWidget(t, e, i) {
    let s = this.afterWidget && t.flags & 48 && (this.afterWidget.flags & 48) == (t.flags & 48);
    s || this.flushBuffer();
    let r = this.ensureMarks(e, i);
    !s && !(t.flags & 16) && r.append(this.getBuffer(1)), r.append(t), this.pos += t.length, this.afterWidget = t;
  }
  addMark(t, e, i) {
    this.flushBuffer(), this.ensureMarks(e, i).append(t), this.pos += t.length, this.afterWidget = null;
  }
  addBlockWidget(t) {
    this.getBlockPos().append(t), this.pos += t.length, this.lastBlock = t, this.endLine();
  }
  continueWidget(t) {
    let e = this.afterWidget || this.lastBlock;
    e.length += t, this.pos += t;
  }
  addLineStart(t, e) {
    var i;
    t || (t = Cn);
    let s = Wt.start(t, e || ((i = this.cache.find(Wt)) === null || i === void 0 ? void 0 : i.dom), !!e);
    this.getBlockPos().append(this.lastBlock = this.curLine = s);
  }
  addLine(t) {
    this.getBlockPos().append(t), this.pos += t.length, this.lastBlock = t, this.endLine();
  }
  addBreak() {
    this.lastBlock.flags |= 1, this.endLine(), this.pos++;
  }
  addLineStartIfNotCovered(t) {
    this.blockPosCovered() || this.addLineStart(t);
  }
  ensureLine(t) {
    this.curLine || this.addLineStart(t);
  }
  ensureMarks(t, e) {
    var i;
    let s = this.curLine;
    for (let r = t.length - 1; r >= 0; r--) {
      let o = t[r], l;
      if (e > 0 && (l = s.lastChild) && l instanceof Y && l.mark.eq(o))
        s = l, e--;
      else {
        let h = Y.of(o, (i = this.cache.find(Y, (a) => a.mark.eq(o))) === null || i === void 0 ? void 0 : i.dom);
        s.append(h), s = h, e = 0;
      }
    }
    return s;
  }
  endLine() {
    if (this.curLine) {
      this.flushBuffer();
      let t = this.curLine.lastChild;
      (!t || !ls(this.curLine, !1) || t.dom.nodeName != "BR" && t.isWidget() && !(b.ios && ls(this.curLine, !0))) && this.curLine.append(this.cache.findWidget(
        Ue,
        0,
        32
        /* TileFlag.After */
      ) || new kt(
        Ue.toDOM(),
        0,
        Ue,
        32
        /* TileFlag.After */
      )), this.curLine = this.afterWidget = null;
    }
  }
  updateBlockWrappers() {
    this.wrapperPos > this.pos + 1e4 && (this.blockWrappers.goto(this.pos), this.wrappers.length = 0);
    for (let t = this.wrappers.length - 1; t >= 0; t--)
      this.wrappers[t].to < this.pos && this.wrappers.splice(t, 1);
    for (let t = this.blockWrappers; t.value && t.from <= this.pos; t.next())
      if (t.to >= this.pos) {
        let e = t.rank * 102 + t.value.rank, i = new Fr(t.from, t.to, t.value, e), s = this.wrappers.length;
        for (; s > 0 && (this.wrappers[s - 1].rank - i.rank || this.wrappers[s - 1].to - i.to) < 0; )
          s--;
        this.wrappers.splice(s, 0, i);
      }
    this.wrapperPos = this.pos;
  }
  getBlockPos() {
    var t;
    this.updateBlockWrappers();
    let e = this.root;
    for (let i of this.wrappers) {
      let s = e.lastChild;
      if (i.from < this.pos && s instanceof at && s.wrapper.eq(i.wrapper))
        e = s;
      else {
        let r = at.of(i.wrapper, (t = this.cache.find(at, (o) => o.wrapper.eq(i.wrapper))) === null || t === void 0 ? void 0 : t.dom);
        e.append(r), e = r;
      }
    }
    return e;
  }
  blockPosCovered() {
    let t = this.lastBlock;
    return t != null && !t.breakAfter && (!t.isWidget() || (t.flags & 160) > 0);
  }
  getBuffer(t) {
    let e = 2 | (t < 0 ? 16 : 32), i = this.cache.find(
      Be,
      void 0,
      1
      /* Reused.Full */
    );
    return i && (i.flags = e), i || new Be(e);
  }
  flushBuffer() {
    this.afterWidget && !(this.afterWidget.flags & 32) && (this.afterWidget.parent.append(this.getBuffer(-1)), this.afterWidget = null);
  }
}
class zr {
  constructor(t) {
    this.skipCount = 0, this.text = "", this.textOff = 0, this.cursor = t.iter();
  }
  skip(t) {
    this.textOff + t <= this.text.length ? this.textOff += t : (this.skipCount += t - (this.text.length - this.textOff), this.text = "", this.textOff = 0);
  }
  next(t) {
    if (this.textOff == this.text.length) {
      let { value: s, lineBreak: r, done: o } = this.cursor.next(this.skipCount);
      if (this.skipCount = 0, o)
        throw new Error("Ran out of text content when drawing inline views");
      this.text = s;
      let l = this.textOff = Math.min(t, s.length);
      return r ? null : s.slice(0, l);
    }
    let e = Math.min(this.text.length, this.textOff + t), i = this.text.slice(this.textOff, e);
    return this.textOff = e, i;
  }
}
const Re = [kt, Wt, xt, Y, Be, at, Fe];
for (let n = 0; n < Re.length; n++)
  Re[n].bucket = n;
class Kr {
  constructor(t) {
    this.view = t, this.buckets = Re.map(() => []), this.index = Re.map(() => 0), this.reused = /* @__PURE__ */ new Map();
  }
  // Put a tile in the cache.
  add(t) {
    let e = t.constructor.bucket, i = this.buckets[e];
    i.length < 6 ? i.push(t) : i[
      this.index[e] = (this.index[e] + 1) % 6
      /* C.Bucket */
    ] = t;
  }
  find(t, e, i = 2) {
    let s = t.bucket, r = this.buckets[s], o = this.index[s];
    for (let l = 0; l < r.length; l++) {
      let h = (l + o) % r.length, a = r[h];
      if ((!e || e(a)) && !this.reused.has(a))
        return r.splice(h, 1), h < o && this.index[s]--, this.reused.set(a, i), a;
    }
    return null;
  }
  findWidget(t, e, i) {
    let s = this.buckets[0];
    if (s.length)
      for (let r = 0, o = 0; ; r++) {
        if (r == s.length) {
          if (o)
            return null;
          o = 1, r = 0;
        }
        let l = s[r];
        if (!this.reused.has(l) && (o == 0 ? l.widget.compare(t) : l.widget.constructor == t.constructor && t.updateDOM(l.dom, this.view, l.widget)))
          return s.splice(r, 1), r < this.index[0] && this.index[0]--, l.widget == t && l.length == e && (l.flags & 497) == i ? (this.reused.set(
            l,
            1
            /* Reused.Full */
          ), l) : (this.reused.set(
            l,
            2
            /* Reused.DOM */
          ), new kt(l.dom, e, t, l.flags & -498 | i));
      }
  }
  reuse(t) {
    return this.reused.set(
      t,
      1
      /* Reused.Full */
    ), t;
  }
  maybeReuse(t, e = 2) {
    if (!this.reused.has(t))
      return this.reused.set(t, e), t.dom;
  }
  clear() {
    for (let t = 0; t < this.buckets.length; t++)
      this.buckets[t].length = this.index[t] = 0;
  }
}
class qr {
  constructor(t, e, i, s, r) {
    this.view = t, this.decorations = s, this.disallowBlockEffectsFor = r, this.openWidget = !1, this.openMarks = 0, this.cache = new Kr(t), this.text = new zr(t.state.doc), this.builder = new Vr(this.cache, new Fe(t, t.contentDOM), T.iter(i)), this.cache.reused.set(
      e,
      2
      /* Reused.DOM */
    ), this.old = new Hr(e), this.reuseWalker = {
      skip: (o, l, h) => {
        if (this.cache.add(o), o.isComposite())
          return !1;
      },
      enter: (o) => this.cache.add(o),
      leave: () => {
      },
      break: () => {
      }
    };
  }
  run(t, e) {
    let i = e && this.getCompositionContext(e.text);
    for (let s = 0, r = 0, o = 0; ; ) {
      let l = o < t.length ? t[o++] : null, h = l ? l.fromA : this.old.root.length;
      if (h > s) {
        let a = h - s;
        this.preserve(a, !o, !l), s = h, r += a;
      }
      if (!l)
        break;
      e && l.fromA <= e.range.fromA && l.toA >= e.range.toA ? (this.forward(l.fromA, e.range.fromA, e.range.fromA < e.range.toA ? 1 : -1), this.emit(r, e.range.fromB), this.builder.flushBuffer(), this.cache.clear(), this.builder.addComposition(e, i), this.text.skip(e.range.toB - e.range.fromB), this.forward(e.range.fromA, l.toA), this.emit(e.range.toB, l.toB)) : (this.forward(l.fromA, l.toA), this.emit(r, l.toB)), r = l.toB, s = l.toA;
    }
    return this.builder.curLine && this.builder.endLine(), this.builder.root;
  }
  preserve(t, e, i) {
    let s = Yr(this.old), r = this.openMarks;
    this.old.advance(t, i ? 1 : -1, {
      skip: (o, l, h) => {
        if (o.isWidget())
          if (this.openWidget)
            this.builder.continueWidget(h - l);
          else {
            let a = h > 0 || l < o.length ? kt.of(o.widget, this.view, h - l, o.flags & 496, this.cache.maybeReuse(o)) : this.cache.reuse(o);
            a.flags & 256 ? (a.flags &= -2, this.builder.addBlockWidget(a)) : (this.builder.ensureLine(null), this.builder.addInlineWidget(a, s, r), r = s.length);
          }
        else if (o.isText())
          this.builder.ensureLine(null), !l && h == o.length && !this.cache.reused.has(o) ? this.builder.addText(o.text, s, r, this.cache.reuse(o)) : (this.cache.add(o), this.builder.addText(o.text.slice(l, h), s, r)), r = s.length;
        else if (o.isLine())
          o.flags &= -2, this.cache.reused.set(
            o,
            1
            /* Reused.Full */
          ), this.builder.addLine(o);
        else if (o instanceof Be)
          this.cache.add(o);
        else if (o instanceof Y)
          this.builder.ensureLine(null), this.builder.addMark(o, s, r), this.cache.reused.set(
            o,
            1
            /* Reused.Full */
          ), r = s.length;
        else
          return !1;
        this.openWidget = !1;
      },
      enter: (o) => {
        o.isLine() ? this.builder.addLineStart(o.attrs, this.cache.maybeReuse(o)) : (this.cache.add(o), o instanceof Y && s.unshift(o.mark)), this.openWidget = !1;
      },
      leave: (o) => {
        o.isLine() ? s.length && (s.length = r = 0) : o instanceof Y && (s.shift(), r = Math.min(r, s.length));
      },
      break: () => {
        this.builder.addBreak(), this.openWidget = !1;
      }
    }), this.text.skip(t);
  }
  emit(t, e) {
    let i = null, s = this.builder, r = -1, o = T.spans(this.decorations, t, e, {
      point: (l, h, a, f, c, u) => {
        if (a instanceof vt) {
          if (this.disallowBlockEffectsFor[u]) {
            if (a.block)
              throw new RangeError("Block decorations may not be specified via plugins");
            if (h > this.view.state.doc.lineAt(l).to)
              throw new RangeError("Decorations that replace line breaks may not be specified via plugins");
          }
          if (r = f.length, c > f.length)
            s.continueWidget(h - l);
          else {
            let d = a.widget || (a.block ? Nt.block : Nt.inline), g = $r(a), p = this.cache.findWidget(d, h - l, g) || kt.of(d, this.view, h - l, g);
            a.block ? (a.startSide > 0 && s.addLineStartIfNotCovered(i), s.addBlockWidget(p)) : (s.ensureLine(i), s.addInlineWidget(p, f, c));
          }
          i = null;
        } else
          i = jr(i, a);
        h > l && this.text.skip(h - l);
      },
      span: (l, h, a, f) => {
        for (let c = l; c < h; ) {
          let u = this.text.next(Math.min(512, h - c));
          u == null ? (s.addLineStartIfNotCovered(i), s.addBreak(), c++) : (s.ensureLine(i), s.addText(u, a, c == l ? f : a.length), c += u.length), i = null;
        }
        r = a.length;
      }
    });
    r > -1 && (this.openWidget = o > r), this.openWidget || s.addLineStartIfNotCovered(i), this.openMarks = o;
  }
  forward(t, e, i = 1) {
    e - t <= 10 ? this.old.advance(e - t, i, this.reuseWalker) : (this.old.advance(5, -1, this.reuseWalker), this.old.advance(e - t - 10, -1), this.old.advance(5, i, this.reuseWalker));
  }
  getCompositionContext(t) {
    let e = [], i = null;
    for (let s = t.parentNode; ; s = s.parentNode) {
      let r = E.get(s);
      if (s == this.view.contentDOM)
        break;
      r instanceof Y ? e.push(r) : r != null && r.isLine() ? i = r : r instanceof at || (s.nodeName == "DIV" && !i ? i = new Wt(s, Cn) : i || e.push(Y.of(new he({ tagName: s.nodeName.toLowerCase(), attributes: wr(s) }), s)));
    }
    return i ? { line: i, marks: e } : null;
  }
}
function ls(n, t) {
  let e = (i) => {
    for (let s of i.children)
      if ((t ? s.isText() : s.length) || e(s))
        return !0;
    return !1;
  };
  return e(n);
}
function $r(n) {
  let t = n.isReplace ? (n.startSide < 0 ? 64 : 0) | (n.endSide > 0 ? 128 : 0) : n.startSide > 0 ? 32 : 16;
  return n.block && (t |= 256), t;
}
const Cn = { class: "cm-line" };
function jr(n, t) {
  let e = t.spec.attributes, i = t.spec.class;
  return !e && !i || (n || (n = { class: "cm-line" }), e && Li(e, n), i && (n.class += " " + i)), n;
}
function Yr(n) {
  let t = [];
  for (let e = n.parents.length; e > 1; e--) {
    let i = e == n.parents.length ? n.tile : n.parents[e].tile;
    i instanceof Y && t.push(i.mark);
  }
  return t;
}
function Ye(n) {
  let t = E.get(n);
  return t && t.setDOM(n.cloneNode()), n;
}
class Nt extends le {
  constructor(t) {
    super(), this.tag = t;
  }
  eq(t) {
    return t.tag == this.tag;
  }
  toDOM() {
    return document.createElement(this.tag);
  }
  updateDOM(t) {
    return t.nodeName.toLowerCase() == this.tag;
  }
  get isHidden() {
    return !0;
  }
}
Nt.inline = /* @__PURE__ */ new Nt("span");
Nt.block = /* @__PURE__ */ new Nt("div");
const Ue = /* @__PURE__ */ new class extends le {
  toDOM() {
    return document.createElement("br");
  }
  get isHidden() {
    return !0;
  }
  get editable() {
    return !0;
  }
}();
class hs {
  constructor(t) {
    this.view = t, this.decorations = [], this.blockWrappers = [], this.dynamicDecorationMap = [!1], this.domChanged = null, this.hasComposition = null, this.editContextFormatting = P.none, this.lastCompositionAfterCursor = !1, this.minWidth = 0, this.minWidthFrom = 0, this.minWidthTo = 0, this.impreciseAnchor = null, this.impreciseHead = null, this.forceSelection = !1, this.lastUpdate = Date.now(), this.updateDeco(), this.tile = new Fe(t, t.contentDOM), this.updateInner([new X(0, 0, 0, t.state.doc.length)], null);
  }
  // Update the document view to a given state.
  update(t) {
    var e;
    let i = t.changedRanges;
    this.minWidth > 0 && i.length && (i.every(({ fromA: f, toA: c }) => c < this.minWidthFrom || f > this.minWidthTo) ? (this.minWidthFrom = t.changes.mapPos(this.minWidthFrom, 1), this.minWidthTo = t.changes.mapPos(this.minWidthTo, 1)) : this.minWidth = this.minWidthFrom = this.minWidthTo = 0), this.updateEditContextFormatting(t);
    let s = -1;
    this.view.inputState.composing >= 0 && !this.view.observer.editContext && (!((e = this.domChanged) === null || e === void 0) && e.newSel ? s = this.domChanged.newSel.head : !eo(t.changes, this.hasComposition) && !t.selectionSet && (s = t.state.selection.main.head));
    let r = s > -1 ? Gr(this.view, t.changes, s) : null;
    if (this.domChanged = null, this.hasComposition) {
      let { from: f, to: c } = this.hasComposition;
      i = new X(f, c, t.changes.mapPos(f, -1), t.changes.mapPos(c, 1)).addToSet(i.slice());
    }
    this.hasComposition = r ? { from: r.range.fromB, to: r.range.toB } : null, (b.ie || b.chrome) && !r && t && t.state.doc.lines != t.startState.doc.lines && (this.forceSelection = !0);
    let o = this.decorations, l = this.blockWrappers;
    this.updateDeco();
    let h = Qr(o, this.decorations, t.changes);
    h.length && (i = X.extendWithRanges(i, h));
    let a = _r(l, this.blockWrappers, t.changes);
    return a.length && (i = X.extendWithRanges(i, a)), r && !i.some((f) => f.fromA <= r.range.fromA && f.toA >= r.range.toA) && (i = r.range.addToSet(i.slice())), this.tile.flags & 2 && i.length == 0 ? !1 : (this.updateInner(i, r), t.transactions.length && (this.lastUpdate = Date.now()), !0);
  }
  // Used by update and the constructor do perform the actual DOM
  // update
  updateInner(t, e) {
    this.view.viewState.mustMeasureContent = !0;
    let { observer: i } = this.view;
    i.ignore(() => {
      if (e || t.length) {
        let o = this.tile, l = new qr(this.view, o, this.blockWrappers, this.decorations, this.dynamicDecorationMap);
        e && E.get(e.text) && l.cache.reused.set(
          E.get(e.text),
          2
          /* Reused.DOM */
        ), this.tile = l.run(t, e), xi(o, l.cache.reused);
      }
      this.tile.dom.style.height = this.view.viewState.contentHeight / this.view.scaleY + "px", this.tile.dom.style.flexBasis = this.minWidth ? this.minWidth + "px" : "";
      let r = b.chrome || b.ios ? { node: i.selectionRange.focusNode, written: !1 } : void 0;
      this.tile.sync(r), r && (r.written || i.selectionRange.focusNode != r.node || !this.tile.dom.contains(r.node)) && (this.forceSelection = !0), this.tile.dom.style.height = "";
    });
    let s = [];
    if (this.view.viewport.from || this.view.viewport.to < this.view.state.doc.length)
      for (let r of this.tile.children)
        r.isWidget() && r.widget instanceof Ge && s.push(r.dom);
    i.updateGaps(s);
  }
  updateEditContextFormatting(t) {
    this.editContextFormatting = this.editContextFormatting.map(t.changes);
    for (let e of t.transactions)
      for (let i of e.effects)
        i.is(wn) && (this.editContextFormatting = i.value);
  }
  // Sync the DOM selection to this.state.selection
  updateSelection(t = !1, e = !1) {
    (t || !this.view.observer.selectionRange.focusNode) && this.view.observer.readSelectionRange();
    let { dom: i } = this.tile, s = this.view.root.activeElement, r = s == i, o = !r && !(this.view.state.facet(rt) || i.tabIndex > -1) && Xt(i, this.view.observer.selectionRange) && !(s && i.contains(s));
    if (!(r || e || o))
      return;
    let l = this.forceSelection;
    this.forceSelection = !1;
    let h = this.view.state.selection.main, a, f;
    if (h.empty ? f = a = this.inlineDOMNearPos(h.anchor, h.assoc || 1) : (f = this.inlineDOMNearPos(h.head, h.head == h.from ? 1 : -1), a = this.inlineDOMNearPos(h.anchor, h.anchor == h.from ? 1 : -1)), b.gecko && h.empty && !this.hasComposition && Ur(a)) {
      let u = document.createTextNode("");
      this.view.observer.ignore(() => a.node.insertBefore(u, a.node.childNodes[a.offset] || null)), a = f = new Z(u, 0), l = !0;
    }
    let c = this.view.observer.selectionRange;
    (l || !c.focusNode || (!Qt(a.node, a.offset, c.anchorNode, c.anchorOffset) || !Qt(f.node, f.offset, c.focusNode, c.focusOffset)) && !this.suppressWidgetCursorChange(c, h)) && (this.view.observer.ignore(() => {
      b.android && b.chrome && i.contains(c.focusNode) && to(c.focusNode, i) && (i.blur(), i.focus({ preventScroll: !0 }));
      let u = ne(this.view.root);
      if (u) if (h.empty) {
        if (b.gecko) {
          let d = Xr(a.node, a.offset);
          if (d && d != 3) {
            let g = (d == 1 ? en : sn)(a.node, a.offset);
            g && (a = new Z(g.node, g.offset));
          }
        }
        u.collapse(a.node, a.offset), h.bidiLevel != null && u.caretBidiLevel !== void 0 && (u.caretBidiLevel = h.bidiLevel);
      } else if (u.extend) {
        u.collapse(a.node, a.offset);
        try {
          u.extend(f.node, f.offset);
        } catch {
        }
      } else {
        let d = document.createRange();
        h.anchor > h.head && ([a, f] = [f, a]), d.setEnd(f.node, f.offset), d.setStart(a.node, a.offset), u.removeAllRanges(), u.addRange(d);
      }
      o && this.view.root.activeElement == i && (i.blur(), s && s.focus());
    }), this.view.observer.setSelectionRange(a, f)), this.impreciseAnchor = a.precise ? null : new Z(c.anchorNode, c.anchorOffset), this.impreciseHead = f.precise ? null : new Z(c.focusNode, c.focusOffset);
  }
  // If a zero-length widget is inserted next to the cursor during
  // composition, avoid moving it across it and disrupting the
  // composition.
  suppressWidgetCursorChange(t, e) {
    return this.hasComposition && e.empty && Qt(t.focusNode, t.focusOffset, t.anchorNode, t.anchorOffset) && this.posFromDOM(t.focusNode, t.focusOffset) == e.head;
  }
  enforceCursorAssoc() {
    if (this.hasComposition)
      return;
    let { view: t } = this, e = t.state.selection.main, i = ne(t.root), { anchorNode: s, anchorOffset: r } = t.observer.selectionRange;
    if (!i || !e.empty || !e.assoc || !i.modify)
      return;
    let o = this.lineAt(e.head, e.assoc);
    if (!o)
      return;
    let l = o.posAtStart;
    if (e.head == l || e.head == l + o.length)
      return;
    let h = this.coordsAt(e.head, -1), a = this.coordsAt(e.head, 1);
    if (!h || !a || h.bottom > a.top)
      return;
    let f = this.domAtPos(e.head + e.assoc, e.assoc);
    i.collapse(f.node, f.offset), i.modify("move", e.assoc < 0 ? "forward" : "backward", "lineboundary"), t.observer.readSelectionRange();
    let c = t.observer.selectionRange;
    t.docView.posFromDOM(c.anchorNode, c.anchorOffset) != e.from && i.collapse(s, r);
  }
  posFromDOM(t, e) {
    let i = this.tile.nearest(t);
    if (!i)
      return this.tile.dom.compareDocumentPosition(t) & 2 ? 0 : this.view.state.doc.length;
    let s = i.posAtStart;
    if (i.isComposite()) {
      let r;
      if (t == i.dom)
        r = i.dom.childNodes[e];
      else {
        let o = ft(t) == 0 ? 0 : e == 0 ? -1 : 1;
        for (; ; ) {
          let l = t.parentNode;
          if (l == i.dom)
            break;
          o == 0 && l.firstChild != l.lastChild && (t == l.firstChild ? o = -1 : o = 1), t = l;
        }
        o < 0 ? r = t : r = t.nextSibling;
      }
      if (r == i.dom.firstChild)
        return s;
      for (; r && !E.get(r); )
        r = r.nextSibling;
      if (!r)
        return s + i.length;
      for (let o = 0, l = s; ; o++) {
        let h = i.children[o];
        if (h.dom == r)
          return l;
        l += h.length + h.breakAfter;
      }
    } else return i.isText() ? t == i.dom ? s + e : s + (e ? i.length : 0) : s;
  }
  domAtPos(t, e) {
    let { tile: i, offset: s } = this.tile.resolveBlock(t, e);
    return i.isWidget() ? i.domPosFor(s, e) : i.domIn(s, e);
  }
  inlineDOMNearPos(t, e) {
    let i, s = -1, r = !1, o, l = -1, h = !1;
    return this.tile.blockTiles((a, f) => {
      if (a.isWidget()) {
        if (a.flags & 32 && f >= t)
          return !0;
        a.flags & 16 && (r = !0);
      } else {
        let c = f + a.length;
        if (f <= t && (i = a, s = t - f, r = c < t), c >= t && !o && (o = a, l = t - f, h = f > t), f > t && o)
          return !0;
      }
    }), !i && !o ? this.domAtPos(t, e) : (r && o ? i = null : h && i && (o = null), i && e < 0 || !o ? i.domIn(s, e) : o.domIn(l, e));
  }
  // Get the coord of the element at the given side of the given
  // position. If rtl is given, flatten it using that text direction.
  coordsAt(t, e, i) {
    let { tile: s, offset: r } = this.tile.resolveBlock(t, e);
    return s.isWidget() ? s.widget instanceof Ge ? null : s.coordsInWidget(r, e, !0) : s.coordsIn(r, e, i);
  }
  lineAt(t, e) {
    let { tile: i } = this.tile.resolveBlock(t, e);
    return i.isLine() ? i : null;
  }
  coordsForChar(t) {
    let { tile: e, offset: i } = this.tile.resolveBlock(t, 1);
    if (!e.isLine())
      return null;
    function s(r, o) {
      if (r.isComposite())
        for (let l of r.children) {
          if (l.length >= o) {
            let h = s(l, o);
            if (h)
              return h;
          }
          if (o -= l.length, o < 0)
            break;
        }
      else if (r.isText() && o < r.length) {
        let l = st(r.text, o);
        if (l == o)
          return null;
        let h = oe(r.dom, o, l).getClientRects();
        for (let a = 0; a < h.length; a++) {
          let f = h[a];
          if (a == h.length - 1 || f.top < f.bottom && f.left < f.right)
            return f;
        }
      }
      return null;
    }
    return s(e, i);
  }
  measureVisibleLineHeights(t) {
    let e = [], { from: i, to: s } = t, r = this.view.contentDOM.clientWidth, o = r > Math.max(this.view.scrollDOM.clientWidth, this.minWidth) + 1, l = -1, h = this.view.textDirection == N.LTR, a = 0, f = (c, u, d) => {
      for (let g = 0; g < c.children.length && !(u > s); g++) {
        let p = c.children[g], m = u + p.length, w = p.dom.getBoundingClientRect(), { height: S } = w;
        if (d && !g && (a += w.top - d.top), p instanceof at)
          m > i && f(p, u, w);
        else if (u >= i && (a > 0 && e.push(-a), e.push(S + a), a = 0, o)) {
          let x = p.dom.lastChild, M = x ? Jt(x) : [];
          if (M.length) {
            let k = M[M.length - 1], O = h ? k.right - w.left : w.right - k.left;
            O > l && (l = O, this.minWidth = r, this.minWidthFrom = u, this.minWidthTo = m);
          }
        }
        d && g == c.children.length - 1 && (a += d.bottom - w.bottom), u = m + p.breakAfter;
      }
    };
    return f(this.tile, 0, null), e;
  }
  textDirectionAt(t) {
    let { tile: e } = this.tile.resolveBlock(t, 1);
    return getComputedStyle(e.dom).direction == "rtl" ? N.RTL : N.LTR;
  }
  measureTextSize() {
    let t = this.tile.blockTiles((o) => {
      if (o.isLine() && o.children.length && o.length <= 20) {
        let l = 0, h;
        for (let a of o.children) {
          if (!a.isText() || /[^ -~]/.test(a.text))
            return;
          let f = Jt(a.dom);
          if (f.length != 1)
            return;
          l += f[0].width, h = f[0].height;
        }
        if (l)
          return {
            lineHeight: o.dom.getBoundingClientRect().height,
            charWidth: l / o.length,
            textHeight: h
          };
      }
    });
    if (t)
      return t;
    let e = document.createElement("div"), i, s, r;
    return e.className = "cm-line", e.style.width = "99999px", e.style.position = "absolute", e.textContent = "abc def ghi jkl mno pqr stu", this.view.observer.ignore(() => {
      this.tile.dom.appendChild(e);
      let o = Jt(e.firstChild)[0];
      i = e.getBoundingClientRect().height, s = o && o.width ? o.width / 27 : 7, r = o && o.height ? o.height : i, e.remove();
    }), { lineHeight: i, charWidth: s, textHeight: r };
  }
  computeBlockGapDeco() {
    let t = [], e = this.view.viewState;
    for (let i = 0, s = 0; ; s++) {
      let r = s == e.viewports.length ? null : e.viewports[s], o = r ? r.from - 1 : this.view.state.doc.length;
      if (o > i) {
        let l = (e.lineBlockAt(o).bottom - e.lineBlockAt(i).top) / this.view.scaleY;
        t.push(P.replace({
          widget: new Ge(l),
          block: !0,
          inclusive: !0,
          isBlockGap: !0
        }).range(i, o));
      }
      if (!r)
        break;
      i = r.to + 1;
    }
    return P.set(t);
  }
  updateDeco() {
    let t = 1, e = this.view.state.facet(Ne).map((r) => (this.dynamicDecorationMap[t++] = typeof r == "function") ? r(this.view) : r), i = !1, s = this.view.state.facet(Fi).map((r, o) => {
      let l = typeof r == "function";
      return l && (i = !0), l ? r(this.view) : r;
    });
    for (s.length && (this.dynamicDecorationMap[t++] = i, e.push(T.join(s))), this.decorations = [
      this.editContextFormatting,
      ...e,
      this.computeBlockGapDeco(),
      this.view.viewState.lineGapDeco
    ]; t < this.decorations.length; )
      this.dynamicDecorationMap[t++] = !1;
    this.blockWrappers = this.view.state.facet(bn).map((r) => typeof r == "function" ? r(this.view) : r);
  }
  scrollIntoView(t) {
    if (t.isSnapshot) {
      let a = this.view.viewState.lineBlockAt(t.range.head);
      this.view.scrollDOM.scrollTop = a.top - t.yMargin, this.view.scrollDOM.scrollLeft = t.xMargin;
      return;
    }
    for (let a of this.view.state.facet(mn))
      try {
        if (a(this.view, t.range, t))
          return !0;
      } catch (f) {
        lt(this.view.state, f, "scroll handler");
      }
    let { range: e } = t, i = this.coordsAt(e.head, e.assoc || (e.head > e.anchor ? -1 : 1)), s;
    if (!i)
      return;
    !e.empty && (s = this.coordsAt(e.anchor, e.anchor > e.head ? -1 : 1)) && (i = {
      left: Math.min(i.left, s.left),
      top: Math.min(i.top, s.top),
      right: Math.max(i.right, s.right),
      bottom: Math.max(i.bottom, s.bottom)
    });
    let r = kn(this.view), o = {
      left: i.left - r.left,
      top: i.top - r.top,
      right: i.right + r.right,
      bottom: i.bottom + r.bottom
    }, { offsetWidth: l, offsetHeight: h } = this.view.scrollDOM;
    if (xr(this.view.scrollDOM, o, e.head < e.anchor ? -1 : 1, t.x, t.y, Math.max(Math.min(t.xMargin, l), -l), Math.max(Math.min(t.yMargin, h), -h), this.view.textDirection == N.LTR), window.visualViewport && window.innerHeight - window.visualViewport.height > 1 && (i.top > window.visualViewport.offsetTop + window.visualViewport.height || i.bottom < window.visualViewport.offsetTop)) {
      let a = this.view.docView.lineAt(e.head, 1);
      if (a) {
        let f = Qs(a.dom);
        a.dom.scrollIntoView({ block: "nearest" }), Zs(f, !1);
      }
    }
  }
  lineHasWidget(t) {
    let e = (i) => i.isWidget() || i.children.some(e);
    return e(this.tile.resolveBlock(t, 1).tile);
  }
  destroy() {
    xi(this.tile);
  }
}
function xi(n, t) {
  let e = t == null ? void 0 : t.get(n);
  if (e != 1) {
    e == null && n.destroy();
    for (let i of n.children)
      xi(i, t);
  }
}
function Ur(n) {
  return H(n.node) && n.node.firstChild && (n.offset == 0 || n.node.childNodes[n.offset - 1].contentEditable == "false") && (n.offset == n.node.childNodes.length || n.node.childNodes[n.offset].contentEditable == "false");
}
function An(n, t) {
  let e = n.observer.selectionRange;
  if (!e.focusNode)
    return null;
  let i = en(e.focusNode, e.focusOffset), s = sn(e.focusNode, e.focusOffset), r = i || s;
  if (s && i && s.node != i.node) {
    let l = E.get(s.node);
    if (!l || l.isText() && l.text != s.node.nodeValue)
      r = s;
    else if (n.docView.lastCompositionAfterCursor) {
      let h = E.get(i.node);
      !h || h.isText() && h.text != i.node.nodeValue || (r = s);
    }
  }
  if (n.docView.lastCompositionAfterCursor = r != i, !r)
    return null;
  let o = t - r.offset;
  return { from: o, to: o + r.node.nodeValue.length, node: r.node };
}
function Gr(n, t, e) {
  let i = An(n, e);
  if (!i)
    return null;
  let { node: s, from: r, to: o } = i, l = s.nodeValue;
  if (/[\n\r]/.test(l) || n.state.doc.sliceString(i.from, i.to) != l)
    return null;
  let h = t.invertedDesc;
  return { range: new X(h.mapPos(r), h.mapPos(o), r, o), text: s };
}
function Xr(n, t) {
  return H(n) ? (t && n.childNodes[t - 1].contentEditable == "false" ? 1 : 0) | (t < n.childNodes.length && n.childNodes[t].contentEditable == "false" ? 2 : 0) : 0;
}
let Jr = class {
  constructor() {
    this.changes = [];
  }
  compareRange(t, e) {
    Dt(t, e, this.changes);
  }
  comparePoint(t, e) {
    Dt(t, e, this.changes);
  }
  boundChange(t) {
    Dt(t, t, this.changes);
  }
};
function Qr(n, t, e) {
  let i = new Jr();
  return T.compare(n, t, e, i), i.changes;
}
class Zr {
  constructor() {
    this.changes = [];
  }
  compareRange(t, e) {
    Dt(t, e, this.changes);
  }
  comparePoint() {
  }
  boundChange(t) {
    Dt(t, t, this.changes);
  }
}
function _r(n, t, e) {
  let i = new Zr();
  return T.compare(n, t, e, i), i.changes;
}
function to(n, t) {
  for (let e = n; e && e != t; e = e.assignedSlot || e.parentNode)
    if (H(e) && e.contentEditable == "false")
      return !0;
  return !1;
}
function eo(n, t) {
  let e = !1;
  return t && n.iterChangedRanges((i, s) => {
    i < t.to && s > t.from && (e = !0);
  }), e;
}
class Ge extends le {
  constructor(t) {
    super(), this.height = t;
  }
  toDOM() {
    let t = document.createElement("div");
    return t.className = "cm-gap", this.updateDOM(t), t;
  }
  eq(t) {
    return t.height == this.height;
  }
  updateDOM(t) {
    return t.style.height = this.height + "px", !0;
  }
  get editable() {
    return !0;
  }
  get estimatedHeight() {
    return this.height;
  }
  ignoreEvent() {
    return !1;
  }
}
function io(n, t, e = 1) {
  let i = n.charCategorizer(t), s = n.doc.lineAt(t), r = t - s.from;
  if (s.length == 0)
    return y.cursor(t);
  r == 0 ? e = 1 : r == s.length && (e = -1);
  let o = r, l = r;
  e < 0 ? o = st(s.text, r, !1) : l = st(s.text, r);
  let h = i(s.text.slice(o, l));
  for (; o > 0; ) {
    let a = st(s.text, o, !1);
    if (i(s.text.slice(a, o)) != h)
      break;
    o = a;
  }
  for (; l < s.length; ) {
    let a = st(s.text, l);
    if (i(s.text.slice(l, a)) != h)
      break;
    l = a;
  }
  return y.undirectionalRange(o + s.from, l + s.from);
}
function so(n, t, e, i, s) {
  let r = Math.round((i - t.left) * n.defaultCharacterWidth);
  if (n.lineWrapping && e.height > n.defaultLineHeight * 1.5) {
    let l = n.viewState.heightOracle.textHeight, h = Math.floor((s - e.top - (n.defaultLineHeight - l) * 0.5) / l);
    r += h * n.viewState.heightOracle.lineLength;
  }
  let o = n.state.sliceDoc(e.from, e.to);
  return e.from + cr(o, r, n.state.tabSize);
}
function no(n, t, e) {
  let i = n.lineBlockAt(t);
  if (Array.isArray(i.type)) {
    let s;
    for (let r of i.type) {
      if (r.from > t)
        break;
      if (!(r.to < t)) {
        if (r.from < t && r.to > t)
          return r;
        (!s || r.type == J.Text && (s.type != r.type || (e < 0 ? r.from < t : r.to > t))) && (s = r);
      }
    }
    return s || i;
  }
  return i;
}
function ro(n, t, e, i) {
  let s = no(n, t.head, t.assoc || -1), r = !i || s.type != J.Text || !(n.lineWrapping || s.widgetLineBreaks) ? null : n.coordsAtPos(t.assoc < 0 && t.head > s.from ? t.head - 1 : t.head);
  if (r) {
    let o = n.dom.getBoundingClientRect(), l = n.textDirectionAt(s.from), h = n.posAndSideAtCoords({
      x: e == (l == N.LTR) ? o.right - 1 : o.left + 1,
      y: (r.top + r.bottom) / 2
    });
    if (h)
      return y.cursor(h.pos, h.assoc);
  }
  return y.cursor(e ? s.to : s.from, e ? 1 : -1);
}
function as(n, t, e, i) {
  let s = n.state.doc.lineAt(t.head), r = n.bidiSpans(s), o = n.textDirectionAt(s.from);
  for (let l = t, h = null; ; ) {
    let a = Rr(s, r, o, l, e), f = hn;
    if (!a) {
      if (s.number == (e ? n.state.doc.lines : 1))
        return l;
      f = `
`, s = n.state.doc.line(s.number + (e ? 1 : -1)), r = n.bidiSpans(s), a = e ? y.cursor(s.from, -1) : y.cursor(s.to, 1);
    }
    if (h) {
      if (!h(f))
        return l;
    } else {
      if (!i)
        return a;
      h = i(f);
    }
    l = a;
  }
}
function oo(n, t, e) {
  let i = n.state.charCategorizer(t), s = i(e);
  return (r) => {
    let o = i(r);
    return s == ot.Space && (s = o), s == o;
  };
}
function lo(n, t, e, i) {
  let s = t.head, r = e ? 1 : -1;
  if (s == (e ? n.state.doc.length : 0))
    return y.cursor(s, t.assoc);
  let o = t.goalColumn, l, h = n.contentDOM.getBoundingClientRect(), a = n.coordsAtPos(s, t.assoc || ((t.empty ? e : t.head == t.from) ? 1 : -1)), f = n.documentTop;
  if (a)
    o == null && (o = a.left - h.left), l = r < 0 ? a.top : a.bottom;
  else {
    let g = n.viewState.lineBlockAt(s);
    o == null && (o = Math.min(h.right - h.left, n.defaultCharacterWidth * (s - g.from))), l = (r < 0 ? g.top : g.bottom) + f;
  }
  let c = h.left + o, u = n.viewState.heightOracle.textHeight >> 1, d = i ?? u;
  for (let g = 0; ; g += u) {
    let p = l + (d + g) * r, m = Si(n, { x: c, y: p }, !1, r);
    if (e ? p > h.bottom : p < h.top)
      return y.cursor(m.pos, m.assoc);
    let w = n.coordsAtPos(m.pos, m.assoc), S = w ? (w.top + w.bottom) / 2 : 0;
    if (!w || (e ? S > l : S < l))
      return y.cursor(m.pos, m.assoc, void 0, o);
  }
}
function Zt(n, t, e) {
  for (; ; ) {
    let i = 0;
    for (let s of n)
      s.between(t - 1, t + 1, (r, o, l) => {
        if (t > r && t < o) {
          let h = i || e || (t - r < o - t ? -1 : 1);
          t = h < 0 ? r : o, i = h;
        }
      });
    if (!i)
      return t;
  }
}
function Mn(n, t) {
  let e = null;
  for (let i = 0; i < t.ranges.length; i++) {
    let s = t.ranges[i], r = null;
    if (s.empty) {
      let o = Zt(n, s.from, 0);
      o != s.from && (r = y.cursor(o, -1));
    } else {
      let o = Zt(n, s.from, -1), l = Zt(n, s.to, 1);
      (o != s.from || l != s.to) && (s.undirectional ? r = y.undirectionalRange(s.from, s.to) : r = y.range(s.from == s.anchor ? o : l, s.from == s.head ? o : l));
    }
    r && (e || (e = t.ranges.slice()), e[i] = r);
  }
  return e ? y.create(e, t.mainIndex) : t;
}
function Xe(n, t, e) {
  let i = Zt(n.state.facet(fe).map((s) => s(n)), e.from, t.head > e.from ? -1 : 1);
  return i == e.from ? e : y.cursor(i, i < e.from ? 1 : -1);
}
class it {
  constructor(t, e) {
    this.pos = t, this.assoc = e;
  }
}
function Si(n, t, e, i) {
  let s = n.contentDOM.getBoundingClientRect(), r = s.top + n.viewState.paddingTop, { x: o, y: l } = t, h = l - r, a;
  for (; ; ) {
    if (h < 0)
      return new it(0, 1);
    if (h > n.viewState.docHeight)
      return new it(n.state.doc.length, -1);
    if (a = n.elementAtHeight(h), i == null)
      break;
    if (a.type == J.Text) {
      if (i < 0 ? a.to < n.viewport.from : a.from > n.viewport.to)
        break;
      let u = n.docView.coordsAt(i < 0 ? a.from : a.to, i > 0 ? -1 : 1);
      if (u && (i < 0 ? u.top <= h + r : u.bottom >= h + r))
        break;
    }
    let c = n.viewState.heightOracle.textHeight / 2;
    h = i > 0 ? a.bottom + c : a.top - c;
  }
  if (n.viewport.from >= a.to || n.viewport.to <= a.from) {
    if (e)
      return null;
    if (a.type == J.Text) {
      let c = so(n, s, a, o, l);
      return new it(c, c == a.from ? 1 : -1);
    }
  }
  if (a.type != J.Text)
    return h < (a.top + a.bottom) / 2 ? new it(a.from, 1) : new it(a.to, -1);
  let f = n.docView.lineAt(a.from, 2);
  return (!f || f.length != a.length) && (f = n.docView.lineAt(a.from, -2)), new ho(n, o, l, n.textDirectionAt(a.from)).scanTile(f, a.from);
}
class ho {
  constructor(t, e, i, s) {
    this.view = t, this.x = e, this.y = i, this.baseDir = s, this.line = null, this.spans = null;
  }
  bidiSpansAt(t) {
    return (!this.line || this.line.from > t || this.line.to < t) && (this.line = this.view.state.doc.lineAt(t), this.spans = this.view.bidiSpans(this.line)), this;
  }
  baseDirAt(t, e) {
    let { line: i, spans: s } = this.bidiSpansAt(t);
    return s[nt.find(s, t - i.from, -1, e)].level == this.baseDir;
  }
  dirAt(t, e) {
    let { line: i, spans: s } = this.bidiSpansAt(t);
    return s[nt.find(s, t - i.from, -1, e)].dir;
  }
  // Used to short-circuit bidi tests for content with a uniform direction
  bidiIn(t, e) {
    let { spans: i, line: s } = this.bidiSpansAt(t);
    return i.length > 1 || i.length && (i[0].level != this.baseDir || i[0].to + s.from < e);
  }
  // Scan through the rectangles for the content of a tile with inline
  // content, looking for one that overlaps the queried position
  // vertically and is closest horizontally. The caller is responsible
  // for dividing its content into N pieces, and pass an array with
  // N+1 positions (including the position after the last piece). For
  // a text tile, these will be character clusters, for a composite
  // tile, these will be child tiles.
  scan(t, e, i = !1) {
    let s = 0, r = t.length - 1, o = /* @__PURE__ */ new Set(), l = this.bidiIn(t[0], t[r]), h, a, f = -1, c = 1e9, u;
    t: for (; s < r; ) {
      let g = r - s, p = s + r >> 1;
      e: if (o.has(p)) {
        for (let S = 1; S < g; S++) {
          let x = p + S;
          if (x >= r && (x -= g), !o.has(x)) {
            p = x;
            break e;
          }
        }
        break t;
      }
      o.add(p);
      let m = e(p), w = 0;
      if (m)
        for (let S = 0; S < m.length; S++) {
          let x = m[S];
          if (!(x.width == 0 && m.length > 1))
            if (x.bottom < this.y)
              (!h || h.bottom < x.bottom) && (h = x), w = 1;
            else if (x.top > this.y)
              (!a || a.top > x.top) && (a = x), w = -1;
            else {
              let M = x.left > this.x ? this.x - x.left : x.right < this.x ? this.x - x.right : 0, k = Math.abs(M);
              k < c && (f = p, c = k, u = x), M && (w = M < 0 == (this.baseDir == N.LTR) ? -1 : 1);
            }
        }
      w == -1 && (!l || this.baseDirAt(t[p], 1)) ? r = p : w == 1 && (!l || this.baseDirAt(t[p + 1], -1)) && (s = p + 1);
    }
    if (!u) {
      if (!a && !h)
        return { i: 0, after: !1 };
      let g = h && (!a || this.y - h.bottom < a.top - this.y) ? h : a;
      return this.y = (g.top + g.bottom) / 2, this.scan(t, e, !0);
    }
    if (c && !i) {
      let { top: g, bottom: p } = u;
      if (h && h.bottom > (g + g + p) / 3)
        return this.y = h.bottom - 1, this.scan(t, e, !0);
      if (a && a.top < (g + p + p) / 3)
        return this.y = a.top + 1, this.scan(t, e, !0);
    }
    let d = (l ? this.dirAt(t[f], 1) : this.baseDir) == N.LTR;
    return {
      i: f,
      // Test whether x is closes to the start or end of this element
      after: this.x > (u.left + u.right) / 2 == d
    };
  }
  scanText(t, e) {
    let i = [];
    for (let r = 0; r < t.length; r = st(t.text, r))
      i.push(e + r);
    i.push(e + t.length);
    let s = this.scan(i, (r) => {
      let o = i[r] - e, l = i[r + 1] - e;
      return oe(t.dom, o, l).getClientRects();
    });
    return s.after ? new it(i[s.i + 1], -1) : new it(i[s.i], 1);
  }
  scanTile(t, e) {
    if (!t.length)
      return new it(e, 1);
    if (t.children.length == 1) {
      let l = t.children[0];
      if (l.isText())
        return this.scanText(l, e);
      if (l.isComposite())
        return this.scanTile(l, e);
    }
    let i = [e];
    for (let l = 0, h = e; l < t.children.length; l++)
      i.push(h += t.children[l].length);
    let s = this.scan(i, (l) => {
      let h = t.children[l];
      return h.flags & 48 ? null : (H(h.dom) ? h.dom : oe(h.dom, 0, h.length)).getClientRects();
    }), r = t.children[s.i], o = i[s.i];
    return r.isText() ? this.scanText(r, o) : r.isComposite() ? this.scanTile(r, o) : s.after ? new it(i[s.i + 1], -1) : new it(o, 1);
  }
}
const Mt = "￿";
class ao {
  constructor(t, e) {
    this.points = t, this.view = e, this.text = "", this.lineSeparator = e.state.facet(R.lineSeparator);
  }
  append(t) {
    this.text += t;
  }
  lineBreak() {
    this.text += Mt;
  }
  readRange(t, e) {
    if (!t)
      return this;
    let i = t.parentNode;
    for (let s = t; ; ) {
      this.findPointBefore(i, s);
      let r = this.text.length;
      this.readNode(s);
      let o = E.get(s), l = s.nextSibling;
      if (l == e) {
        o != null && o.breakAfter && !l && i != this.view.contentDOM && this.lineBreak();
        break;
      }
      let h = E.get(l);
      (o && h ? o.breakAfter : (o ? o.breakAfter : Te(s)) || Te(l) && (s.nodeName != "BR" || o != null && o.isWidget()) && this.text.length > r) && !co(l, e) && this.lineBreak(), s = l;
    }
    return this.findPointBefore(i, e), this;
  }
  readTextNode(t) {
    let e = t.nodeValue;
    for (let i of this.points)
      i.node == t && (i.pos = this.text.length + Math.min(i.offset, e.length));
    for (let i = 0, s = this.lineSeparator ? null : /\r\n?|\n/g; ; ) {
      let r = -1, o = 1, l;
      if (this.lineSeparator ? (r = e.indexOf(this.lineSeparator, i), o = this.lineSeparator.length) : (l = s.exec(e)) && (r = l.index, o = l[0].length), this.append(e.slice(i, r < 0 ? e.length : r)), r < 0)
        break;
      if (this.lineBreak(), o > 1)
        for (let h of this.points)
          h.node == t && h.pos > this.text.length && (h.pos -= o - 1);
      i = r + o;
    }
  }
  readNode(t) {
    let e = E.get(t), i = e && e.overrideDOMText;
    if (i != null) {
      this.findPointInside(t, i.length);
      for (let s = i.iter(); !s.next().done; )
        s.lineBreak ? this.lineBreak() : this.append(s.value);
    } else Pt(t) ? this.readTextNode(t) : t.nodeName == "BR" ? t.nextSibling && this.lineBreak() : H(t) && this.readRange(t.firstChild, null);
  }
  findPointBefore(t, e) {
    for (let i of this.points)
      i.node == t && t.childNodes[i.offset] == e && (i.pos = this.text.length);
  }
  findPointInside(t, e) {
    for (let i of this.points)
      (Pt(t) ? i.node == t : t.contains(i.node)) && (i.pos = this.text.length + (fo(t, i.node, i.offset) ? e : 0));
  }
}
function fo(n, t, e) {
  for (; ; ) {
    if (!t || e < ft(t))
      return !1;
    if (t == n)
      return !0;
    e = pt(t) + 1, t = t.parentNode;
  }
}
function co(n, t) {
  let e;
  for (; !(n == t || !n); n = n.nextSibling) {
    let i = E.get(n);
    if (!(i != null && i.isWidget()))
      return !1;
    i && (e || (e = [])).push(i);
  }
  if (e)
    for (let i of e) {
      let s = i.overrideDOMText;
      if (s != null && s.length)
        return !1;
    }
  return !0;
}
class fs {
  constructor(t, e) {
    this.node = t, this.offset = e, this.pos = -1;
  }
}
class uo {
  constructor(t, e, i, s) {
    this.typeOver = s, this.bounds = null, this.text = "", this.domChanged = e > -1;
    let { impreciseHead: r, impreciseAnchor: o } = t.docView, l = t.state.selection;
    if (t.state.readOnly && e > -1)
      this.newSel = null;
    else if (e > -1 && (this.bounds = On(t.docView.tile, e, i, 0))) {
      let h = r || o ? [] : po(t), a = new ao(h, t);
      a.readRange(this.bounds.startDOM, this.bounds.endDOM), this.text = a.text, this.newSel = mo(h, this.bounds.from);
    } else {
      let h = t.observer.selectionRange, a = r && r.node == h.focusNode && r.offset == h.focusOffset || !pi(t.contentDOM, h.focusNode) ? l.main.head : t.docView.posFromDOM(h.focusNode, h.focusOffset), f = o && o.node == h.anchorNode && o.offset == h.anchorOffset || !pi(t.contentDOM, h.anchorNode) ? l.main.anchor : t.docView.posFromDOM(h.anchorNode, h.anchorOffset), c = t.viewport;
      if ((b.ios || b.chrome) && a != f && Math.min(a, f) <= l.main.from && Math.max(a, f) >= l.main.to && (c.from > 0 || c.to < t.state.doc.length)) {
        let u = Math.min(a, f), d = Math.max(a, f), g = c.from - u, p = c.to - d;
        (g == 0 || g == 1 || u == 0) && (p == 0 || p == -1 || d == t.state.doc.length) && (a = 0, f = t.state.doc.length);
      }
      if (t.inputState.composing > -1 && l.ranges.length > 1)
        this.newSel = l.replaceRange(y.range(f, a));
      else if (t.lineWrapping && f == a && !(l.main.empty && l.main.head == a) && t.inputState.lastTouchTime > Date.now() - 100) {
        let u = t.coordsAtPos(a, -1), d = 0;
        u && (d = t.inputState.lastTouchY <= u.bottom ? -1 : 1), this.newSel = y.create([y.cursor(a, d)]);
      } else
        this.newSel = y.single(f, a);
    }
  }
}
function On(n, t, e, i) {
  if (n.isComposite()) {
    let s = -1, r = -1, o = -1, l = -1;
    for (let h = 0, a = i, f = i; h < n.children.length; h++) {
      let c = n.children[h], u = a + c.length;
      if (a < t && u > e)
        return On(c, t, e, a);
      if (u >= t && s == -1 && (s = h, r = a), a > e && c.dom.parentNode == n.dom) {
        o = h, l = f;
        break;
      }
      f = u, a = u + c.breakAfter;
    }
    return {
      from: r,
      to: l < 0 ? i + n.length : l,
      startDOM: (s ? n.children[s - 1].dom.nextSibling : null) || n.dom.firstChild,
      endDOM: o < n.children.length && o >= 0 ? n.children[o].dom : null
    };
  } else return n.isText() ? { from: i, to: i + n.length, startDOM: n.dom, endDOM: n.dom.nextSibling } : null;
}
function Tn(n, t) {
  let e, { newSel: i } = t, { state: s } = n, r = s.selection.main, o = n.inputState.lastKeyTime > Date.now() - 100 ? n.inputState.lastKeyCode : -1;
  if (t.bounds) {
    let { from: l, to: h } = t.bounds, a = r.from, f = null;
    (o === 8 || b.android && t.text.length < h - l) && (a = r.to, f = "end");
    let c = s.doc.sliceString(l, h, Mt), u, d;
    !r.empty && r.from >= l && r.to <= h && (t.typeOver || c != t.text) && c.slice(0, r.from - l) == t.text.slice(0, r.from - l) && c.slice(r.to - l) == t.text.slice(u = t.text.length - (c.length - (r.to - l))) ? e = {
      from: r.from,
      to: r.to,
      insert: A.of(t.text.slice(r.from - l, u).split(Mt))
    } : (d = Dn(c, t.text, a - l, f)) && (b.chrome && o == 13 && d.toB == d.from + 2 && t.text.slice(d.from, d.toB) == Mt + Mt && d.toB--, e = {
      from: l + d.from,
      to: l + d.toA,
      insert: A.of(t.text.slice(d.from, d.toB).split(Mt))
    });
  } else i && (!n.hasFocus && s.facet(rt) || vi(i, r)) && (i = null);
  if (!e && !i)
    return !1;
  if ((b.mac || b.android) && e && e.from == e.to && e.from == r.head - 1 && /^\. ?$/.test(e.insert.toString()) && n.contentDOM.getAttribute("autocorrect") == "off" ? (i && e.insert.length == 2 && (i = y.single(i.main.anchor - 1, i.main.head - 1)), e = { from: e.from, to: e.to, insert: A.of([e.insert.toString().replace(".", " ")]) }) : s.doc.lineAt(r.from).to < r.to && n.docView.lineHasWidget(r.to) && n.inputState.insertingTextAt > Date.now() - 50 ? e = {
    from: r.from,
    to: r.to,
    insert: s.toText(n.inputState.insertingText)
  } : b.chrome && e && e.from == e.to && e.from == r.head && e.insert.toString() == `
 ` && n.lineWrapping && (i && (i = y.single(i.main.anchor - 1, i.main.head - 1)), e = { from: r.from, to: r.to, insert: A.of([" "]) }), e)
    return Vi(n, e, i, o);
  if (i && !vi(i, r)) {
    let l = !1, h = "select";
    return n.inputState.lastSelectionTime > Date.now() - 50 && (n.inputState.lastSelectionOrigin == "select" && (l = !0), h = n.inputState.lastSelectionOrigin, h == "select.pointer" && (i = Mn(s.facet(fe).map((a) => a(n)), i))), n.dispatch({ selection: i, scrollIntoView: l, userEvent: h }), !0;
  } else
    return !1;
}
function Vi(n, t, e, i = -1) {
  if (b.ios && n.inputState.flushIOSKey(t))
    return !0;
  let s = n.state.selection.main;
  if (b.android && (t.to == s.to && // GBoard will sometimes remove a space it just inserted
  // after a completion when you press enter
  (t.from == s.from || t.from == s.from - 1 && n.state.sliceDoc(t.from, s.from) == " ") && t.insert.length == 1 && t.insert.lines == 2 && Bt(n.contentDOM, "Enter", 13) || (t.from == s.from - 1 && t.to == s.to && t.insert.length == 0 || i == 8 && t.insert.length < t.to - t.from && t.to > s.head) && Bt(n.contentDOM, "Backspace", 8) || t.from == s.from && t.to == s.to + 1 && t.insert.length == 0 && Bt(n.contentDOM, "Delete", 46)))
    return !0;
  let r = t.insert.toString();
  n.inputState.composing >= 0 && n.inputState.composing++;
  let o, l = () => o || (o = go(n, t, e));
  return n.state.facet(dn).some((h) => h(n, t.from, t.to, r, l)) || n.dispatch(l()), !0;
}
function go(n, t, e) {
  let i, s = n.state, r = s.selection.main, o = -1;
  if (t.from == t.to && t.from < r.from || t.from > r.to) {
    let h = t.from < r.from ? -1 : 1, a = h < 0 ? r.from : r.to, f = Zt(s.facet(fe).map((c) => c(n)), a, h);
    t.from == f && (o = f);
  }
  if (o > -1)
    i = {
      changes: t,
      selection: y.cursor(t.from + t.insert.length, -1)
    };
  else if (t.from >= r.from && t.to <= r.to && t.to - t.from >= (r.to - r.from) / 3 && (!e || e.main.empty && e.main.from == t.from + t.insert.length) && n.inputState.composing < 0) {
    let h = r.from < t.from ? s.sliceDoc(r.from, t.from) : "", a = r.to > t.to ? s.sliceDoc(t.to, r.to) : "";
    i = s.replaceSelection(n.state.toText(h + t.insert.sliceString(0, void 0, n.state.lineBreak) + a));
  } else {
    let h = s.changes(t), a = e && e.main.to <= h.newLength ? e.main : void 0;
    if (s.selection.ranges.length > 1 && (n.inputState.composing >= 0 || n.inputState.compositionPendingChange) && t.to <= r.to + 10 && t.to >= r.to - 10) {
      let f = n.state.sliceDoc(t.from, t.to), c, u = e && An(n, e.main.head);
      if (u) {
        let g = t.insert.length - (t.to - t.from);
        c = { from: u.from, to: u.to - g };
      } else
        c = n.state.doc.lineAt(r.head);
      let d = r.to - t.to;
      i = s.changeByRange((g) => {
        if (g.from == r.from && g.to == r.to)
          return { changes: h, range: a || g.map(h) };
        let p = g.to - d, m = p - f.length;
        if (n.state.sliceDoc(m, p) != f || // Unfortunately, there's no way to make multiple
        // changes in the same node work without aborting
        // composition, so cursors in the composition range are
        // ignored.
        p >= c.from && m <= c.to)
          return { range: g };
        let w = s.changes({ from: m, to: p, insert: t.insert }), S = g.to - r.to;
        return {
          changes: w,
          range: a ? y.range(Math.max(0, a.anchor + S), Math.max(0, a.head + S)) : g.map(w)
        };
      });
    } else
      i = {
        changes: h,
        selection: a && s.selection.replaceRange(a)
      };
  }
  let l = "input.type";
  return (n.composing || n.inputState.compositionPendingChange && n.inputState.compositionEndedAt > Date.now() - 50) && (n.inputState.compositionPendingChange = !1, l += ".compose", n.inputState.compositionFirstChange && (l += ".start", n.inputState.compositionFirstChange = !1)), s.update(i, { userEvent: l, scrollIntoView: !0 });
}
function Dn(n, t, e, i) {
  let s = Math.min(n.length, t.length), r = 0;
  for (; r < s && n.charCodeAt(r) == t.charCodeAt(r); )
    r++;
  if (r == s && n.length == t.length)
    return null;
  let o = n.length, l = t.length;
  for (; o > 0 && l > 0 && n.charCodeAt(o - 1) == t.charCodeAt(l - 1); )
    o--, l--;
  if (i == "end") {
    let h = Math.max(0, r - Math.min(o, l));
    e -= o + h - r;
  }
  if (o < r && n.length < t.length) {
    let h = e <= r && e >= o ? r - e : 0;
    r -= h, l = r + (l - o), o = r;
  } else if (l < r) {
    let h = e <= r && e >= l ? r - e : 0;
    r -= h, o = r + (o - l), l = r;
  }
  return { from: r, toA: o, toB: l };
}
function po(n) {
  let t = [];
  if (n.root.activeElement != n.contentDOM)
    return t;
  let { anchorNode: e, anchorOffset: i, focusNode: s, focusOffset: r } = n.observer.selectionRange;
  return e && (t.push(new fs(e, i)), (s != e || r != i) && t.push(new fs(s, r))), t;
}
function mo(n, t) {
  if (n.length == 0)
    return null;
  let e = n[0].pos, i = n.length == 2 ? n[1].pos : e;
  return e < 0 || i < 0 ? null : e == i ? y.create([y.cursor(i + t, -1)]) : y.single(e + t, i + t);
}
function vi(n, t) {
  return t.head == n.main.head && t.anchor == n.main.anchor;
}
class wo {
  setSelectionOrigin(t) {
    this.lastSelectionOrigin = t, this.lastSelectionTime = Date.now();
  }
  constructor(t) {
    this.view = t, this.lastKeyCode = 0, this.lastKeyTime = 0, this.touchActive = !1, this.lastTouchTime = 0, this.lastTouchX = 0, this.lastTouchY = 0, this.lastFocusTime = 0, this.lastScrollTop = 0, this.lastScrollLeft = 0, this.lastWheelEvent = 0, this.pendingIOSKey = void 0, this.lastIOSMomentumScroll = 0, this.tabFocusMode = -1, this.lastSelectionOrigin = null, this.lastSelectionTime = 0, this.lastContextMenu = 0, this.scrollHandlers = [], this.handlers = /* @__PURE__ */ Object.create(null), this.composing = -1, this.compositionFirstChange = null, this.compositionEndedAt = 0, this.compositionPendingKey = !1, this.compositionPendingChange = !1, this.insertingText = "", this.insertingTextAt = 0, this.mouseSelection = null, this.draggedContent = null, this.handleEvent = this.handleEvent.bind(this), this.notifiedFocused = t.hasFocus, b.safari && t.contentDOM.addEventListener("input", () => null), b.gecko && Lo(t.contentDOM.ownerDocument);
  }
  handleEvent(t) {
    !Mo(this.view, t) || this.ignoreDuringComposition(t) || t.type == "keydown" && this.keydown(t) || (this.view.updateState != 0 ? Promise.resolve().then(() => this.runHandlers(t.type, t)) : this.runHandlers(t.type, t));
  }
  runHandlers(t, e) {
    let i = this.handlers[t];
    if (i) {
      for (let s of i.observers)
        s(this.view, e);
      for (let s of i.handlers) {
        if (e.defaultPrevented)
          break;
        if (s(this.view, e)) {
          e.preventDefault();
          break;
        }
      }
    }
  }
  ensureHandlers(t) {
    let e = bo(t), i = this.handlers, s = this.view.contentDOM;
    for (let r in e)
      if (r != "scroll") {
        let o = !e[r].handlers.length, l = i[r];
        l && o != !l.handlers.length && (s.removeEventListener(r, this.handleEvent), l = null), l || s.addEventListener(r, this.handleEvent, { passive: o });
      }
    for (let r in i)
      r != "scroll" && !e[r] && s.removeEventListener(r, this.handleEvent);
    this.handlers = e;
  }
  keydown(t) {
    if (this.lastKeyCode = t.keyCode, this.lastKeyTime = Date.now(), t.keyCode == 9 && this.tabFocusMode > -1 && (!this.tabFocusMode || Date.now() <= this.tabFocusMode))
      return !0;
    if (this.tabFocusMode > 0 && t.keyCode != 27 && Rn.indexOf(t.keyCode) < 0 && (this.tabFocusMode = -1), b.android && b.chrome && !t.synthetic && (t.keyCode == 13 || t.keyCode == 8))
      return this.view.observer.delayAndroidKey(t.key, t.keyCode), !0;
    if (b.ios && !t.synthetic && !t.altKey && !t.metaKey && (Bn.some((e) => e.keyCode == t.keyCode) && !t.ctrlKey || xo.indexOf(t.key) > -1 && t.ctrlKey)) {
      let e = { ctrlKey: t.ctrlKey, altKey: t.altKey, metaKey: t.metaKey, shiftKey: t.shiftKey };
      e.shiftKey && b.ios && !/^(off|none)$/.test(this.view.contentDOM.autocapitalize) && yo(this.view.win) && (e.shiftKey = !1);
      let i = this.pendingIOSKey = { key: t.key, keyCode: t.keyCode, mods: e };
      return setTimeout(() => {
        this.pendingIOSKey == i && this.flushIOSKey();
      }, 50), !0;
    }
    return t.keyCode != 229 && this.view.observer.forceFlush(), !1;
  }
  flushIOSKey(t) {
    let e = this.pendingIOSKey;
    return !e || this.view.observer.pendingRecords().length || e.key == "Enter" && t && t.from < t.to && /^\S+$/.test(t.insert.toString()) ? !1 : (this.pendingIOSKey = void 0, Bt(this.view.contentDOM, e.key, e.keyCode, e.mods));
  }
  ignoreDuringComposition(t) {
    return !/^key/.test(t.type) || t.synthetic ? !1 : this.composing > 0 ? !0 : b.safari && !b.ios && this.compositionPendingKey && Date.now() - this.compositionEndedAt < 100 ? (this.compositionPendingKey = !1, !0) : !1;
  }
  startMouseSelection(t) {
    this.mouseSelection && this.mouseSelection.destroy(), this.mouseSelection = t;
  }
  update(t) {
    this.view.observer.update(t), this.mouseSelection && this.mouseSelection.update(t), this.draggedContent && t.docChanged && (this.draggedContent = this.draggedContent.map(t.changes)), t.transactions.length && (this.lastKeyCode = this.lastSelectionTime = 0);
  }
  destroy() {
    this.mouseSelection && this.mouseSelection.destroy();
  }
}
function yo(n) {
  return n.visualViewport ? n.visualViewport.height * n.visualViewport.scale / n.document.documentElement.clientHeight < 0.85 : !1;
}
function cs(n, t) {
  return (e, i) => {
    try {
      return t.call(n, i, e);
    } catch (s) {
      lt(e.state, s);
    }
  };
}
function bo(n) {
  let t = /* @__PURE__ */ Object.create(null);
  function e(i) {
    return t[i] || (t[i] = { observers: [], handlers: [] });
  }
  for (let i of n) {
    let s = i.spec, r = s && s.plugin.domEventHandlers, o = s && s.plugin.domEventObservers;
    if (r)
      for (let l in r) {
        let h = r[l];
        h && e(l).handlers.push(cs(i.value, h));
      }
    if (o)
      for (let l in o) {
        let h = o[l];
        h && e(l).observers.push(cs(i.value, h));
      }
  }
  for (let i in _)
    e(i).handlers.push(_[i]);
  for (let i in j)
    e(i).observers.push(j[i]);
  return t;
}
const Bn = [
  { key: "Backspace", keyCode: 8, inputType: "deleteContentBackward" },
  { key: "Enter", keyCode: 13, inputType: "insertParagraph" },
  { key: "Enter", keyCode: 13, inputType: "insertLineBreak" },
  { key: "Delete", keyCode: 46, inputType: "deleteContentForward" }
], xo = "dthko", Rn = [16, 17, 18, 20, 91, 92, 224, 225], pe = 6;
function me(n) {
  return Math.max(0, n) * 0.7 + 8;
}
function So(n, t) {
  return Math.max(Math.abs(n.clientX - t.clientX), Math.abs(n.clientY - t.clientY));
}
class vo {
  constructor(t, e, i, s) {
    this.view = t, this.startEvent = e, this.style = i, this.mustSelect = s, this.scrollSpeed = { x: 0, y: 0 }, this.scrolling = -1, this.lastEvent = e, this.scrollParents = Js(t.contentDOM), this.atoms = t.state.facet(fe).map((o) => o(t));
    let r = t.contentDOM.ownerDocument;
    r.addEventListener("mousemove", this.move = this.move.bind(this)), r.addEventListener("mouseup", this.up = this.up.bind(this)), this.extend = e.shiftKey, this.multiple = t.state.facet(R.allowMultipleSelections) && ko(t, e), this.dragging = Ao(t, e) && Pn(e) == 1 ? null : !1;
  }
  start(t) {
    this.dragging === !1 && this.select(t);
  }
  move(t) {
    if (t.buttons == 0)
      return this.destroy();
    if (this.dragging || this.dragging == null && So(this.startEvent, t) < 10)
      return;
    this.select(this.lastEvent = t);
    let e = 0, i = 0, s = 0, r = 0, o = this.view.win.innerWidth, l = this.view.win.innerHeight;
    this.scrollParents.x && ({ left: s, right: o } = this.scrollParents.x.getBoundingClientRect()), this.scrollParents.y && ({ top: r, bottom: l } = this.scrollParents.y.getBoundingClientRect());
    let h = kn(this.view);
    t.clientX - h.left <= s + pe ? e = -me(s - t.clientX) : t.clientX + h.right >= o - pe && (e = me(t.clientX - o)), t.clientY - h.top <= r + pe ? i = -me(r - t.clientY) : t.clientY + h.bottom >= l - pe && (i = me(t.clientY - l)), this.setScrollSpeed(e, i);
  }
  up(t) {
    this.dragging == null && this.select(this.lastEvent), this.dragging || t.preventDefault(), this.destroy();
  }
  destroy() {
    this.setScrollSpeed(0, 0);
    let t = this.view.contentDOM.ownerDocument;
    t.removeEventListener("mousemove", this.move), t.removeEventListener("mouseup", this.up), this.view.inputState.mouseSelection = this.view.inputState.draggedContent = null;
  }
  setScrollSpeed(t, e) {
    this.scrollSpeed = { x: t, y: e }, t || e ? this.scrolling < 0 && (this.scrolling = setInterval(() => this.scroll(), 50)) : this.scrolling > -1 && (clearInterval(this.scrolling), this.scrolling = -1);
  }
  scroll() {
    let { x: t, y: e } = this.scrollSpeed;
    t && this.scrollParents.x && (this.scrollParents.x.scrollLeft += t, t = 0), e && this.scrollParents.y && (this.scrollParents.y.scrollTop += e, e = 0), (t || e) && this.view.win.scrollBy(t, e), this.dragging === !1 && this.select(this.lastEvent);
  }
  select(t) {
    let { view: e } = this, i = Mn(this.atoms, this.style.get(t, this.extend, this.multiple));
    (this.mustSelect || !i.eq(e.state.selection, this.dragging === !1)) && this.view.dispatch({
      selection: i,
      userEvent: "select.pointer"
    }), this.mustSelect = !1;
  }
  update(t) {
    t.transactions.some((e) => e.isUserEvent("input.type")) ? this.destroy() : this.style.update(t) && setTimeout(() => this.select(this.lastEvent), 20);
  }
}
function ko(n, t) {
  let e = n.state.facet(an);
  return e.length ? e[0](t) : b.mac ? t.metaKey : t.ctrlKey;
}
function Co(n, t) {
  let e = n.state.facet(fn);
  return e.length ? e[0](t) : b.mac ? !t.altKey : !t.ctrlKey;
}
function Ao(n, t) {
  let { main: e } = n.state.selection;
  if (e.empty)
    return !1;
  let i = ne(n.root);
  if (!i || i.rangeCount == 0)
    return !0;
  let s = i.getRangeAt(0).getClientRects();
  for (let r = 0; r < s.length; r++) {
    let o = s[r];
    if (o.left <= t.clientX && o.right >= t.clientX && o.top <= t.clientY && o.bottom >= t.clientY)
      return !0;
  }
  return !1;
}
function Mo(n, t) {
  if (!t.bubbles)
    return !0;
  if (t.defaultPrevented)
    return !1;
  for (let e = t.target, i; e != n.contentDOM; e = e.parentNode)
    if (!e || e.nodeType == 11 || (i = E.get(e)) && i.isWidget() && !i.isHidden && i.widget.ignoreEvent(t))
      return !1;
  return !0;
}
const _ = /* @__PURE__ */ Object.create(null), j = /* @__PURE__ */ Object.create(null), En = b.ie && b.ie_version < 15 || b.ios && b.webkit_version < 604;
function Oo(n) {
  let t = n.dom.parentNode;
  if (!t)
    return;
  let e = t.appendChild(document.createElement("textarea"));
  e.style.cssText = "position: fixed; left: -10000px; top: 10px", e.focus(), setTimeout(() => {
    n.focus(), e.remove(), Ln(n, e.value);
  }, 50);
}
function Ve(n, t, e) {
  for (let i of n.facet(t))
    e = i(e, n);
  return e;
}
function Ln(n, t) {
  t = Ve(n.state, Wi, t);
  let { state: e } = n, i, s = 1, r = e.toText(t), o = r.lines == e.selection.ranges.length;
  if (ki != null && e.selection.ranges.every((h) => h.empty) && ki == r.toString()) {
    let h = -1;
    i = e.changeByRange((a) => {
      let f = e.doc.lineAt(a.from);
      if (f.from == h)
        return { range: a };
      h = f.from;
      let c = e.toText((o ? r.line(s++).text : t) + e.lineBreak);
      return {
        changes: { from: f.from, insert: c },
        range: y.cursor(a.from + c.length, -1)
      };
    });
  } else o ? i = e.changeByRange((h) => {
    let a = r.line(s++);
    return {
      changes: { from: h.from, to: h.to, insert: a.text },
      range: y.cursor(h.from + a.length, -1)
    };
  }) : i = e.replaceSelection(r);
  n.dispatch(i, {
    userEvent: "input.paste",
    scrollIntoView: !0
  });
}
j.scroll = (n) => {
  let t = n.inputState;
  t.lastScrollTop = n.scrollDOM.scrollTop, t.lastScrollLeft = n.scrollDOM.scrollLeft, b.ios && !t.touchActive && (t.lastIOSMomentumScroll = Date.now());
};
j.wheel = j.mousewheel = (n) => {
  n.inputState.lastWheelEvent = Date.now();
};
_.keydown = (n, t) => (n.inputState.setSelectionOrigin("select"), t.keyCode == 27 && n.inputState.tabFocusMode != 0 && (n.inputState.tabFocusMode = Date.now() + 2e3), !1);
j.touchstart = (n, t) => {
  let e = n.inputState, i = t.targetTouches[0];
  e.touchActive = !0, e.lastTouchTime = Date.now(), i && (e.lastTouchX = i.clientX, e.lastTouchY = i.clientY), e.setSelectionOrigin("select.pointer");
};
j.touchmove = (n) => {
  n.inputState.setSelectionOrigin("select.pointer");
};
j.touchend = (n, t) => {
  n.inputState.touchActive = !1;
};
_.mousedown = (n, t) => {
  if (n.observer.flush(), n.inputState.lastTouchTime > Date.now() - 2e3)
    return !1;
  let e = null;
  for (let i of n.state.facet(cn))
    if (e = i(n, t), e)
      break;
  if (!e && t.button == 0 && (e = Do(n, t)), e) {
    let i = !n.hasFocus;
    n.inputState.startMouseSelection(new vo(n, t, e, i)), i && n.observer.ignore(() => {
      _s(n.contentDOM);
      let r = n.root.activeElement;
      r && !r.contains(n.contentDOM) && r.blur();
    });
    let s = n.inputState.mouseSelection;
    if (s)
      return s.start(t), s.dragging === !1;
  } else
    n.inputState.setSelectionOrigin("select.pointer");
  return !1;
};
function us(n, t, e, i) {
  if (i == 1)
    return y.cursor(t, e);
  if (i == 2)
    return io(n.state, t, e);
  {
    let s = n.docView.lineAt(t, e), r = n.state.doc.lineAt(s ? s.posAtEnd : t), o = s ? s.posAtStart : r.from, l = s ? s.posAtEnd : r.to;
    return l < n.state.doc.length && l == r.to && l++, y.undirectionalRange(o, l);
  }
}
const To = b.ie && b.ie_version <= 11;
let ds = null, gs = 0, ps = 0;
function Pn(n) {
  if (!To)
    return n.detail;
  let t = ds, e = ps;
  return ds = n, ps = Date.now(), gs = !t || e > Date.now() - 400 && Math.abs(t.clientX - n.clientX) < 2 && Math.abs(t.clientY - n.clientY) < 2 ? (gs + 1) % 3 : 1;
}
function Do(n, t) {
  let e = n.posAndSideAtCoords({ x: t.clientX, y: t.clientY }, !1), i = Pn(t), s = n.state.selection;
  return {
    update(r) {
      r.docChanged && (e.pos = r.changes.mapPos(e.pos), s = s.map(r.changes));
    },
    get(r, o, l) {
      let h = n.posAndSideAtCoords({ x: r.clientX, y: r.clientY }, !1), a, f = us(n, h.pos, h.assoc, i);
      if (e.pos != h.pos && !o) {
        let c = us(n, e.pos, e.assoc, i), u = Math.min(c.from, f.from), d = Math.max(c.to, f.to);
        f = u < f.from ? y.range(u, d, f.assoc) : y.range(d, u, f.assoc);
      }
      return o ? s.replaceRange(s.main.extend(f.from, f.to, f.assoc)) : l && i == 1 && s.ranges.length > 1 && (a = Bo(s, h.pos)) ? a : l ? s.addRange(f) : y.create([f]);
    }
  };
}
function Bo(n, t) {
  for (let e = 0; e < n.ranges.length; e++) {
    let { from: i, to: s } = n.ranges[e];
    if (i <= t && s >= t)
      return y.create(n.ranges.slice(0, e).concat(n.ranges.slice(e + 1)), n.mainIndex == e ? 0 : n.mainIndex - (n.mainIndex > e ? 1 : 0));
  }
  return null;
}
_.dragstart = (n, t) => {
  let { selection: { main: e } } = n.state;
  if (t.target.draggable) {
    let s = n.docView.tile.nearest(t.target);
    if (s && s.isWidget()) {
      let r = s.posAtStart, o = r + s.length;
      (r >= e.to || o <= e.from) && (e = y.undirectionalRange(r, o));
    }
  }
  let { inputState: i } = n;
  return i.mouseSelection && (i.mouseSelection.dragging = !0), i.draggedContent = e, t.dataTransfer && (t.dataTransfer.setData("Text", Ve(n.state, Ni, n.state.sliceDoc(e.from, e.to))), t.dataTransfer.effectAllowed = "copyMove"), !1;
};
_.dragend = (n) => (n.inputState.draggedContent = null, !1);
function ms(n, t, e, i) {
  if (e = Ve(n.state, Wi, e), !e)
    return;
  let s = n.posAtCoords({ x: t.clientX, y: t.clientY }, !1), { draggedContent: r } = n.inputState, o = i && r && Co(n, t) ? { from: r.from, to: r.to } : null, l = { from: s, insert: e }, h = n.state.changes(o ? [o, l] : l);
  n.focus(), n.dispatch({
    changes: h,
    selection: { anchor: h.mapPos(s, -1), head: h.mapPos(s, 1) },
    userEvent: o ? "move.drop" : "input.drop"
  }), n.inputState.draggedContent = null;
}
_.drop = (n, t) => {
  if (!t.dataTransfer)
    return !1;
  if (n.state.readOnly)
    return !0;
  let e = t.dataTransfer.files;
  if (e && e.length) {
    let i = Array(e.length), s = 0, r = () => {
      ++s == e.length && ms(n, t, i.filter((o) => o != null).join(n.state.lineBreak), !1);
    };
    for (let o = 0; o < e.length; o++) {
      let l = new FileReader();
      l.onerror = r, l.onload = () => {
        /[\x00-\x08\x0e-\x1f]{2}/.test(l.result) || (i[o] = l.result), r();
      }, l.readAsText(e[o]);
    }
    return !0;
  } else {
    let i = t.dataTransfer.getData("Text");
    if (i)
      return ms(n, t, i, !0), !0;
  }
  return !1;
};
_.paste = (n, t) => {
  if (n.state.readOnly)
    return !0;
  n.observer.flush();
  let e = En ? null : t.clipboardData;
  return e ? (Ln(n, e.getData("text/plain") || e.getData("text/uri-list")), !0) : (Oo(n), !1);
};
function Ro(n, t) {
  let e = n.dom.parentNode;
  if (!e)
    return;
  let i = e.appendChild(document.createElement("textarea"));
  i.style.cssText = "position: fixed; left: -10000px; top: 10px", i.value = t, i.focus(), i.selectionEnd = t.length, i.selectionStart = 0, setTimeout(() => {
    i.remove(), n.focus();
  }, 50);
}
function Eo(n) {
  let t = [], e = [], i = !1;
  for (let s of n.selection.ranges)
    s.empty || (t.push(n.sliceDoc(s.from, s.to)), e.push(s));
  if (!t.length) {
    let s = -1;
    for (let { from: r } of n.selection.ranges) {
      let o = n.doc.lineAt(r);
      o.number > s && (t.push(o.text), e.push({ from: o.from, to: Math.min(n.doc.length, o.to + 1) })), s = o.number;
    }
    i = !0;
  }
  return { text: Ve(n, Ni, t.join(n.lineBreak)), ranges: e, linewise: i };
}
let ki = null;
_.copy = _.cut = (n, t) => {
  if (!Xt(n.contentDOM, n.observer.selectionRange))
    return !1;
  let { text: e, ranges: i, linewise: s } = Eo(n.state);
  if (!e && !s)
    return !1;
  ki = s ? e : null, t.type == "cut" && !n.state.readOnly && n.dispatch({
    changes: i,
    scrollIntoView: !0,
    userEvent: "delete.cut"
  });
  let r = En ? null : t.clipboardData;
  return r ? (r.clearData(), r.setData("text/plain", e), !0) : (Ro(n, e), !1);
};
const In = /* @__PURE__ */ Vt.define();
function Wn(n, t) {
  let e = [];
  for (let i of n.facet(gn)) {
    let s = i(n, t);
    s && e.push(s);
  }
  return e.length ? n.update({ effects: e, annotations: In.of(!0) }) : null;
}
function Nn(n) {
  setTimeout(() => {
    let t = n.hasFocus;
    if (t != n.inputState.notifiedFocused) {
      let e = Wn(n.state, t);
      e ? n.dispatch(e) : n.update([]);
    }
  }, 10);
}
j.focus = (n) => {
  n.inputState.lastFocusTime = Date.now(), !n.scrollDOM.scrollTop && (n.inputState.lastScrollTop || n.inputState.lastScrollLeft) && (n.scrollDOM.scrollTop = n.inputState.lastScrollTop, n.scrollDOM.scrollLeft = n.inputState.lastScrollLeft), Nn(n);
};
j.blur = (n) => {
  n.observer.clearSelectionRange(), Nn(n);
};
j.compositionstart = j.compositionupdate = (n, t) => {
  if (!n.observer.editContext && (n.inputState.compositionFirstChange == null && (n.inputState.compositionFirstChange = !0), n.inputState.composing < 0)) {
    let { main: e } = n.state.selection;
    !e.empty && n.lineBlockAt(e.from).from != n.lineBlockAt(e.to).from && !n.state.readOnly && n.dispatch({
      changes: n.state.selection.ranges.filter((i) => !i.empty).map((i) => ({ from: i.from, to: i.to })),
      userEvent: "input"
    }), n.inputState.composing = 0;
  }
};
j.compositionend = (n) => {
  n.observer.editContext || (n.inputState.composing = -1, n.inputState.compositionEndedAt = Date.now(), n.inputState.compositionPendingKey = !0, n.inputState.compositionPendingChange = n.observer.pendingRecords().length > 0, n.inputState.compositionFirstChange = null, b.chrome && b.android ? n.observer.flushSoon() : n.inputState.compositionPendingChange ? Promise.resolve().then(() => n.observer.flush()) : setTimeout(() => {
    n.inputState.composing < 0 && n.docView.hasComposition && n.update([]);
  }, 50));
};
j.contextmenu = (n) => {
  n.inputState.lastContextMenu = Date.now();
};
_.beforeinput = (n, t) => {
  var e, i;
  if ((t.inputType == "insertText" || t.inputType == "insertCompositionText") && (n.inputState.insertingText = t.data, n.inputState.insertingTextAt = Date.now()), t.inputType == "insertReplacementText" && n.observer.editContext) {
    let r = (e = t.dataTransfer) === null || e === void 0 ? void 0 : e.getData("text/plain"), o = t.getTargetRanges();
    if (r && o.length) {
      let l = o[0], h = n.posAtDOM(l.startContainer, l.startOffset), a = n.posAtDOM(l.endContainer, l.endOffset);
      return Vi(n, { from: h, to: a, insert: n.state.toText(r) }, null), !0;
    }
  }
  let s;
  if (b.chrome && b.android && (s = Bn.find((r) => r.inputType == t.inputType)) && (n.observer.delayAndroidKey(s.key, s.keyCode), s.key == "Backspace" || s.key == "Delete")) {
    let r = ((i = window.visualViewport) === null || i === void 0 ? void 0 : i.height) || 0;
    setTimeout(() => {
      var o;
      (((o = window.visualViewport) === null || o === void 0 ? void 0 : o.height) || 0) > r + 10 && n.hasFocus && (n.contentDOM.blur(), n.focus());
    }, 100);
  }
  return b.ios && t.inputType == "deleteContentForward" && n.observer.flushSoon(), b.safari && t.inputType == "insertText" && n.inputState.composing >= 0 && setTimeout(() => j.compositionend(n, t), 20), !1;
};
const ws = /* @__PURE__ */ new Set();
function Lo(n) {
  ws.has(n) || (ws.add(n), n.addEventListener("copy", () => {
  }), n.addEventListener("cut", () => {
  }));
}
const ys = ["pre-wrap", "normal", "pre-line", "break-spaces"];
let Ht = !1;
function bs() {
  Ht = !1;
}
class Po {
  constructor(t) {
    this.lineWrapping = t, this.doc = A.empty, this.heightSamples = {}, this.lineHeight = 14, this.charWidth = 7, this.textHeight = 14, this.lineLength = 30;
  }
  heightForGap(t, e) {
    let i = this.doc.lineAt(e).number - this.doc.lineAt(t).number + 1;
    return this.lineWrapping && (i += Math.max(0, Math.ceil((e - t - i * this.lineLength * 0.5) / this.lineLength))), this.lineHeight * i;
  }
  heightForLine(t) {
    return this.lineWrapping ? (1 + Math.max(0, Math.ceil((t - this.lineLength) / Math.max(1, this.lineLength - 5)))) * this.lineHeight : this.lineHeight;
  }
  setDoc(t) {
    return this.doc = t, this;
  }
  mustRefreshForWrapping(t) {
    return ys.indexOf(t) > -1 != this.lineWrapping;
  }
  mustRefreshForHeights(t) {
    let e = !1;
    for (let i = 0; i < t.length; i++) {
      let s = t[i];
      s < 0 ? i++ : this.heightSamples[Math.floor(s * 10)] || (e = !0, this.heightSamples[Math.floor(s * 10)] = !0);
    }
    return e;
  }
  refresh(t, e, i, s, r, o) {
    let l = ys.indexOf(t) > -1, h = Math.abs(e - this.lineHeight) > 0.3 || this.lineWrapping != l;
    if (this.lineWrapping = l, this.lineHeight = e, this.charWidth = i, this.textHeight = s, this.lineLength = r, h) {
      this.heightSamples = {};
      for (let a = 0; a < o.length; a++) {
        let f = o[a];
        f < 0 ? a++ : this.heightSamples[Math.floor(f * 10)] = !0;
      }
    }
    return h;
  }
}
class Io {
  constructor(t, e) {
    this.from = t, this.heights = e, this.index = 0;
  }
  get more() {
    return this.index < this.heights.length;
  }
}
class Q {
  /**
  @internal
  */
  constructor(t, e, i, s, r) {
    this.from = t, this.length = e, this.top = i, this.height = s, this._content = r;
  }
  /**
  The type of element this is. When querying lines, this may be
  an array of all the blocks that make up the line.
  */
  get type() {
    return typeof this._content == "number" ? J.Text : Array.isArray(this._content) ? this._content : this._content.type;
  }
  /**
  The end of the element as a document position.
  */
  get to() {
    return this.from + this.length;
  }
  /**
  The bottom position of the element.
  */
  get bottom() {
    return this.top + this.height;
  }
  /**
  If this is a widget block, this will return the widget
  associated with it.
  */
  get widget() {
    return this._content instanceof vt ? this._content.widget : null;
  }
  /**
  If this is a textblock, this holds the number of line breaks
  that appear in widgets inside the block.
  */
  get widgetLineBreaks() {
    return typeof this._content == "number" ? this._content : 0;
  }
  /**
  @internal
  */
  join(t) {
    let e = (Array.isArray(this._content) ? this._content : [this]).concat(Array.isArray(t._content) ? t._content : [t]);
    return new Q(this.from, this.length + t.length, this.top, this.height + t.height, e);
  }
}
var B = /* @__PURE__ */ function(n) {
  return n[n.ByPos = 0] = "ByPos", n[n.ByHeight = 1] = "ByHeight", n[n.ByPosNoHeight = 2] = "ByPosNoHeight", n;
}(B || (B = {}));
const Ce = 1e-3;
class $ {
  constructor(t, e, i = 2) {
    this.length = t, this.height = e, this.flags = i;
  }
  get outdated() {
    return (this.flags & 2) > 0;
  }
  set outdated(t) {
    this.flags = (t ? 2 : 0) | this.flags & -3;
  }
  setHeight(t) {
    this.height != t && (Math.abs(this.height - t) > Ce && (Ht = !0), this.height = t);
  }
  // Base case is to replace a leaf node, which simply builds a tree
  // from the new nodes and returns that (HeightMapBranch and
  // HeightMapGap override this to actually use from/to)
  replace(t, e, i) {
    return $.of(i);
  }
  // Again, these are base cases, and are overridden for branch and gap nodes.
  decomposeLeft(t, e) {
    e.push(this);
  }
  decomposeRight(t, e) {
    e.push(this);
  }
  applyChanges(t, e, i, s) {
    let r = this, o = i.doc;
    for (let l = s.length - 1; l >= 0; l--) {
      let { fromA: h, toA: a, fromB: f, toB: c } = s[l], u = r.lineAt(h, B.ByPosNoHeight, i.setDoc(e), 0, 0), d = u.to >= a ? u : r.lineAt(a, B.ByPosNoHeight, i, 0, 0);
      for (c += d.to - a, a = d.to; l > 0 && u.from <= s[l - 1].toA; )
        h = s[l - 1].fromA, f = s[l - 1].fromB, l--, h < u.from && (u = r.lineAt(h, B.ByPosNoHeight, i, 0, 0));
      f += u.from - h, h = u.from;
      let g = zi.build(i.setDoc(o), t, f, c);
      r = Ee(r, r.replace(h, a, g));
    }
    return r.updateHeight(i, 0);
  }
  static empty() {
    return new U(0, 0, 0);
  }
  // nodes uses null values to indicate the position of line breaks.
  // There are never line breaks at the start or end of the array, or
  // two line breaks next to each other, and the array isn't allowed
  // to be empty (same restrictions as return value from the builder).
  static of(t) {
    if (t.length == 1)
      return t[0];
    let e = 0, i = t.length, s = 0, r = 0;
    for (; ; )
      if (e == i)
        if (s > r * 2) {
          let l = t[e - 1];
          l.break ? t.splice(--e, 1, l.left, null, l.right) : t.splice(--e, 1, l.left, l.right), i += 1 + l.break, s -= l.size;
        } else if (r > s * 2) {
          let l = t[i];
          l.break ? t.splice(i, 1, l.left, null, l.right) : t.splice(i, 1, l.left, l.right), i += 2 + l.break, r -= l.size;
        } else
          break;
      else if (s < r) {
        let l = t[e++];
        l && (s += l.size);
      } else {
        let l = t[--i];
        l && (r += l.size);
      }
    let o = !1;
    return t[e - 1] == null ? (o = !0, e--) : t[e] == null && (o = !0, i++), new No($.of(t.slice(0, e)), o, $.of(t.slice(i)));
  }
}
function Ee(n, t) {
  return n == t ? n : (n.constructor != t.constructor && (Ht = !0), t);
}
$.prototype.size = 1;
const Wo = /* @__PURE__ */ P.replace({});
class Hn extends $ {
  constructor(t, e, i) {
    super(t, e), this.deco = i, this.spaceAbove = 0;
  }
  mainBlock(t, e) {
    return new Q(e, this.length, t + this.spaceAbove, this.height - this.spaceAbove, this.deco || 0);
  }
  blockAt(t, e, i, s) {
    return this.spaceAbove && t < i + this.spaceAbove ? new Q(s, 0, i, this.spaceAbove, Wo) : this.mainBlock(i, s);
  }
  lineAt(t, e, i, s, r) {
    let o = this.mainBlock(s, r);
    return this.spaceAbove ? this.blockAt(0, i, s, r).join(o) : o;
  }
  forEachLine(t, e, i, s, r, o) {
    t <= r + this.length && e >= r && o(this.lineAt(0, B.ByPos, i, s, r));
  }
  setMeasuredHeight(t) {
    let e = t.heights[t.index++];
    e < 0 ? (this.spaceAbove = -e, e = t.heights[t.index++]) : this.spaceAbove = 0, this.setHeight(e);
  }
  updateHeight(t, e = 0, i = !1, s) {
    return s && s.from <= e && s.more && this.setMeasuredHeight(s), this.outdated = !1, this;
  }
  toString() {
    return `block(${this.length})`;
  }
}
class U extends Hn {
  constructor(t, e, i) {
    super(t, e, null), this.collapsed = 0, this.widgetHeight = 0, this.breaks = 0, this.spaceAbove = i;
  }
  mainBlock(t, e) {
    return new Q(e, this.length, t + this.spaceAbove, this.height - this.spaceAbove, this.breaks);
  }
  replace(t, e, i) {
    let s = i[0];
    return i.length == 1 && (s instanceof U || s instanceof F && s.flags & 4) && Math.abs(this.length - s.length) < 10 ? (s instanceof F ? s = new U(s.length, this.height, this.spaceAbove) : s.height = this.height, this.outdated || (s.outdated = !1), s) : $.of(i);
  }
  updateHeight(t, e = 0, i = !1, s) {
    return s && s.from <= e && s.more ? this.setMeasuredHeight(s) : (i || this.outdated) && (this.spaceAbove = 0, this.setHeight(Math.max(this.widgetHeight, t.heightForLine(this.length - this.collapsed)) + this.breaks * t.lineHeight)), this.outdated = !1, this;
  }
  toString() {
    return `line(${this.length}${this.collapsed ? -this.collapsed : ""}${this.widgetHeight ? ":" + this.widgetHeight : ""})`;
  }
}
class F extends $ {
  constructor(t) {
    super(t, 0);
  }
  heightMetrics(t, e) {
    let i = t.doc.lineAt(e).number, s = t.doc.lineAt(e + this.length).number, r = s - i + 1, o, l = 0;
    if (t.lineWrapping) {
      let h = Math.min(this.height, t.lineHeight * r);
      o = h / r, this.length > r + 1 && (l = (this.height - h) / (this.length - r - 1));
    } else
      o = this.height / r;
    return { firstLine: i, lastLine: s, perLine: o, perChar: l };
  }
  blockAt(t, e, i, s) {
    let { firstLine: r, lastLine: o, perLine: l, perChar: h } = this.heightMetrics(e, s);
    if (e.lineWrapping) {
      let a = s + (t < e.lineHeight ? 0 : Math.round(Math.max(0, Math.min(1, (t - i) / this.height)) * this.length)), f = e.doc.lineAt(a), c = l + f.length * h, u = Math.max(i, t - c / 2);
      return new Q(f.from, f.length, u, c, 0);
    } else {
      let a = Math.max(0, Math.min(o - r, Math.floor((t - i) / l))), { from: f, length: c } = e.doc.line(r + a);
      return new Q(f, c, i + l * a, l, 0);
    }
  }
  lineAt(t, e, i, s, r) {
    if (e == B.ByHeight)
      return this.blockAt(t, i, s, r);
    if (e == B.ByPosNoHeight) {
      let { from: d, to: g } = i.doc.lineAt(t);
      return new Q(d, g - d, 0, 0, 0);
    }
    let { firstLine: o, perLine: l, perChar: h } = this.heightMetrics(i, r), a = i.doc.lineAt(t), f = l + a.length * h, c = a.number - o, u = s + l * c + h * (a.from - r - c);
    return new Q(a.from, a.length, Math.max(s, Math.min(u, s + this.height - f)), f, 0);
  }
  forEachLine(t, e, i, s, r, o) {
    t = Math.max(t, r), e = Math.min(e, r + this.length);
    let { firstLine: l, perLine: h, perChar: a } = this.heightMetrics(i, r);
    for (let f = t, c = s; f <= e; ) {
      let u = i.doc.lineAt(f);
      if (f == t) {
        let g = u.number - l;
        c += h * g + a * (t - r - g);
      }
      let d = h + a * u.length;
      o(new Q(u.from, u.length, c, d, 0)), c += d, f = u.to + 1;
    }
  }
  replace(t, e, i) {
    let s = this.length - e;
    if (s > 0) {
      let r = i[i.length - 1];
      r instanceof F ? i[i.length - 1] = new F(r.length + s) : i.push(null, new F(s - 1));
    }
    if (t > 0) {
      let r = i[0];
      r instanceof F ? i[0] = new F(t + r.length) : i.unshift(new F(t - 1), null);
    }
    return $.of(i);
  }
  decomposeLeft(t, e) {
    e.push(new F(t - 1), null);
  }
  decomposeRight(t, e) {
    e.push(null, new F(this.length - t - 1));
  }
  updateHeight(t, e = 0, i = !1, s) {
    let r = e + this.length;
    if (s && s.from <= e + this.length && s.more) {
      let o = [], l = Math.max(e, s.from), h = -1;
      for (s.from > e && o.push(new F(s.from - e - 1).updateHeight(t, e)); l <= r && s.more; ) {
        let f = t.doc.lineAt(l).length;
        o.length && o.push(null);
        let c = s.heights[s.index++], u = 0;
        c < 0 && (u = -c, c = s.heights[s.index++]), h == -1 ? h = c : Math.abs(c - h) >= Ce && (h = -2);
        let d = new U(f, c, u);
        d.outdated = !1, o.push(d), l += f + 1;
      }
      l <= r && o.push(null, new F(r - l).updateHeight(t, l));
      let a = $.of(o);
      return (h < 0 || Math.abs(a.height - this.height) >= Ce || Math.abs(h - this.heightMetrics(t, e).perLine) >= Ce) && (Ht = !0), Ee(this, a);
    } else (i || this.outdated) && (this.setHeight(t.heightForGap(e, e + this.length)), this.outdated = !1);
    return this;
  }
  toString() {
    return `gap(${this.length})`;
  }
}
class No extends $ {
  constructor(t, e, i) {
    super(t.length + (e ? 1 : 0) + i.length, t.height + i.height, (e ? 1 : 0) | (t.outdated || i.outdated ? 2 : 0)), this.left = t, this.right = i, this.size = t.size + i.size;
  }
  // Returns 1 if there is a line break between this.left and
  // this.right, 0 otherwise.
  get break() {
    return this.flags & 1;
  }
  blockAt(t, e, i, s) {
    let r = i + this.left.height;
    return t < r ? this.left.blockAt(t, e, i, s) : this.right.blockAt(t, e, r, s + this.left.length + this.break);
  }
  lineAt(t, e, i, s, r) {
    let o = s + this.left.height, l = r + this.left.length + this.break, h = e == B.ByHeight ? t < o : t < l, a = h ? this.left.lineAt(t, e, i, s, r) : this.right.lineAt(t, e, i, o, l);
    if (this.break || (h ? a.to < l : a.from > l))
      return a;
    let f = e == B.ByPosNoHeight ? B.ByPosNoHeight : B.ByPos;
    return h ? a.join(this.right.lineAt(l, f, i, o, l)) : this.left.lineAt(l, f, i, s, r).join(a);
  }
  forEachLine(t, e, i, s, r, o) {
    let l = s + this.left.height, h = r + this.left.length + this.break;
    if (this.break)
      t < h && this.left.forEachLine(t, e, i, s, r, o), e >= h && this.right.forEachLine(t, e, i, l, h, o);
    else {
      let a = this.lineAt(h, B.ByPos, i, s, r);
      t < a.from && this.left.forEachLine(t, Math.min(e, a.from - 1), i, s, r, o), a.to >= t && a.from <= e && o(a), e > a.to && this.right.forEachLine(Math.max(t, a.to + 1), e, i, l, h, o);
    }
  }
  replace(t, e, i) {
    let s = this.left.length + this.break;
    if (e < s)
      return this.balanced(this.left.replace(t, e, i), this.right);
    if (t > this.left.length)
      return this.balanced(this.left, this.right.replace(t - s, e - s, i));
    let r = [];
    t > 0 && this.decomposeLeft(t, r);
    let o = r.length;
    for (let l of i)
      r.push(l);
    if (t > 0 && xs(r, o - 1), e < this.length) {
      let l = r.length;
      this.decomposeRight(e, r), xs(r, l);
    }
    return $.of(r);
  }
  decomposeLeft(t, e) {
    let i = this.left.length;
    if (t <= i)
      return this.left.decomposeLeft(t, e);
    e.push(this.left), this.break && (i++, t >= i && e.push(null)), t > i && this.right.decomposeLeft(t - i, e);
  }
  decomposeRight(t, e) {
    let i = this.left.length, s = i + this.break;
    if (t >= s)
      return this.right.decomposeRight(t - s, e);
    t < i && this.left.decomposeRight(t, e), this.break && t < s && e.push(null), e.push(this.right);
  }
  balanced(t, e) {
    return t.size > 2 * e.size || e.size > 2 * t.size ? $.of(this.break ? [t, null, e] : [t, e]) : (this.left = Ee(this.left, t), this.right = Ee(this.right, e), this.setHeight(t.height + e.height), this.outdated = t.outdated || e.outdated, this.size = t.size + e.size, this.length = t.length + this.break + e.length, this);
  }
  updateHeight(t, e = 0, i = !1, s) {
    let { left: r, right: o } = this, l = e + r.length + this.break, h = null;
    return s && s.from <= e + r.length && s.more ? h = r = r.updateHeight(t, e, i, s) : r.updateHeight(t, e, i), s && s.from <= l + o.length && s.more ? h = o = o.updateHeight(t, l, i, s) : o.updateHeight(t, l, i), h ? this.balanced(r, o) : (this.height = this.left.height + this.right.height, this.outdated = !1, this);
  }
  toString() {
    return this.left + (this.break ? " " : "-") + this.right;
  }
}
function xs(n, t) {
  let e, i;
  n[t] == null && (e = n[t - 1]) instanceof F && (i = n[t + 1]) instanceof F && n.splice(t - 1, 3, new F(e.length + 1 + i.length));
}
const Ho = 5;
class zi {
  constructor(t, e) {
    this.pos = t, this.oracle = e, this.nodes = [], this.lineStart = -1, this.lineEnd = -1, this.covering = null, this.writtenTo = t;
  }
  get isCovered() {
    return this.covering && this.nodes[this.nodes.length - 1] == this.covering;
  }
  span(t, e) {
    if (this.lineStart > -1) {
      let i = Math.min(e, this.lineEnd), s = this.nodes[this.nodes.length - 1];
      s instanceof U ? s.length += i - this.pos : (i > this.pos || !this.isCovered) && this.nodes.push(new U(i - this.pos, -1, 0)), this.writtenTo = i, e > i && (this.nodes.push(null), this.writtenTo++, this.lineStart = -1);
    }
    this.pos = e;
  }
  point(t, e, i) {
    if (t < e || i.heightRelevant) {
      let s = i.widget ? i.widget.estimatedHeight : 0, r = i.widget ? i.widget.lineBreaks : 0;
      s < 0 && (s = this.oracle.lineHeight);
      let o = e - t;
      i.block ? this.addBlock(new Hn(o, s, i)) : (o || r || s >= Ho) && this.addLineDeco(s, r, o);
    } else e > t && this.span(t, e);
    this.lineEnd > -1 && this.lineEnd < this.pos && (this.lineEnd = this.oracle.doc.lineAt(this.pos).to);
  }
  enterLine() {
    if (this.lineStart > -1)
      return;
    let { from: t, to: e } = this.oracle.doc.lineAt(this.pos);
    this.lineStart = t, this.lineEnd = e, this.writtenTo < t && ((this.writtenTo < t - 1 || this.nodes[this.nodes.length - 1] == null) && this.nodes.push(this.blankContent(this.writtenTo, t - 1)), this.nodes.push(null)), this.pos > t && this.nodes.push(new U(this.pos - t, -1, 0)), this.writtenTo = this.pos;
  }
  blankContent(t, e) {
    let i = new F(e - t);
    return this.oracle.doc.lineAt(t).to == e && (i.flags |= 4), i;
  }
  ensureLine() {
    this.enterLine();
    let t = this.nodes.length ? this.nodes[this.nodes.length - 1] : null;
    if (t instanceof U)
      return t;
    let e = new U(0, -1, 0);
    return this.nodes.push(e), e;
  }
  addBlock(t) {
    this.enterLine();
    let e = t.deco;
    e && e.startSide > 0 && !this.isCovered && this.ensureLine(), this.nodes.push(t), this.writtenTo = this.pos = this.pos + t.length, e && e.endSide > 0 && (this.covering = t);
  }
  addLineDeco(t, e, i) {
    let s = this.ensureLine();
    s.length += i, s.collapsed += i, s.widgetHeight = Math.max(s.widgetHeight, t), s.breaks += e, this.writtenTo = this.pos = this.pos + i;
  }
  finish(t) {
    let e = this.nodes.length == 0 ? null : this.nodes[this.nodes.length - 1];
    this.lineStart > -1 && !(e instanceof U) && !this.isCovered ? this.nodes.push(new U(0, -1, 0)) : (this.writtenTo < this.pos || e == null) && this.nodes.push(this.blankContent(this.writtenTo, this.pos));
    let i = t;
    for (let s of this.nodes)
      s instanceof U && s.updateHeight(this.oracle, i), i += s ? s.length : 1;
    return this.nodes;
  }
  // Always called with a region that on both sides either stretches
  // to a line break or the end of the document.
  // The returned array uses null to indicate line breaks, but never
  // starts or ends in a line break, or has multiple line breaks next
  // to each other.
  static build(t, e, i, s) {
    let r = new zi(i, t);
    return T.spans(e, i, s, r, 0), r.finish(i);
  }
}
function Fo(n, t, e) {
  let i = new Vo();
  return T.compare(n, t, e, i, 0), i.changes;
}
class Vo {
  constructor() {
    this.changes = [];
  }
  compareRange() {
  }
  comparePoint(t, e, i, s) {
    (t < e || i && i.heightRelevant || s && s.heightRelevant) && Dt(t, e, this.changes, 5);
  }
}
function zo(n, t) {
  let e = n.getBoundingClientRect(), i = n.ownerDocument, s = i.defaultView || window, r = Math.max(0, e.left), o = Math.min(s.innerWidth, e.right), l = Math.max(0, e.top), h = Math.min(s.innerHeight, e.bottom);
  for (let a = n.parentNode; a && a != i.body; )
    if (H(a)) {
      let f = window.getComputedStyle(a);
      if ((a.scrollHeight > a.clientHeight || a.scrollWidth > a.clientWidth) && f.overflow != "visible") {
        let c = a.getBoundingClientRect();
        r = Math.max(r, c.left), o = Math.min(o, c.right), l = Math.max(l, c.top), h = Math.min(a == n.parentNode ? s.innerHeight : h, c.bottom);
      }
      a = f.position == "absolute" || f.position == "fixed" ? a.offsetParent : a.parentNode;
    } else if (a.nodeType == 11)
      a = a.host;
    else
      break;
  return {
    left: r - e.left,
    right: Math.max(r, o) - e.left,
    top: l - (e.top + t),
    bottom: Math.max(l, h) - (e.top + t)
  };
}
function Ko(n) {
  let t = n.getBoundingClientRect(), e = n.ownerDocument.defaultView || window;
  return t.left < e.innerWidth && t.right > 0 && t.top < e.innerHeight && t.bottom > 0;
}
function qo(n, t) {
  let e = n.getBoundingClientRect();
  return {
    left: 0,
    right: e.right - e.left,
    top: t,
    bottom: e.bottom - (e.top + t)
  };
}
class Je {
  constructor(t, e, i, s) {
    this.from = t, this.to = e, this.size = i, this.displaySize = s;
  }
  static same(t, e) {
    if (t.length != e.length)
      return !1;
    for (let i = 0; i < t.length; i++) {
      let s = t[i], r = e[i];
      if (s.from != r.from || s.to != r.to || s.size != r.size)
        return !1;
    }
    return !0;
  }
  draw(t, e) {
    return P.replace({
      widget: new $o(this.displaySize * (e ? t.scaleY : t.scaleX), e)
    }).range(this.from, this.to);
  }
}
class $o extends le {
  constructor(t, e) {
    super(), this.size = t, this.vertical = e;
  }
  eq(t) {
    return t.size == this.size && t.vertical == this.vertical;
  }
  toDOM() {
    let t = document.createElement("div");
    return this.vertical ? t.style.height = this.size + "px" : (t.style.width = this.size + "px", t.style.height = "2px", t.style.display = "inline-block"), t;
  }
  get estimatedHeight() {
    return this.vertical ? this.size : -1;
  }
}
class Ss {
  constructor(t, e) {
    this.view = t, this.state = e, this.pixelViewport = { left: 0, right: window.innerWidth, top: 0, bottom: 0 }, this.inView = !0, this.paddingTop = 0, this.paddingBottom = 0, this.contentDOMWidth = 0, this.contentDOMHeight = 0, this.editorHeight = 0, this.editorWidth = 0, this.scaleX = 1, this.scaleY = 1, this.scrollOffset = 0, this.scrolledToBottom = !1, this.scrollAnchorPos = 0, this.scrollAnchorHeight = -1, this.scaler = Ci, this.scrollTarget = null, this.printing = !1, this.mustMeasureContent = !0, this.defaultTextDirection = N.LTR, this.visibleRanges = [], this.mustEnforceCursorAssoc = !1;
    let i = e.facet(Hi).some((s) => typeof s != "function" && s.class == "cm-lineWrapping");
    this.heightOracle = new Po(i), this.stateDeco = vs(e), this.heightMap = $.empty().applyChanges(this.stateDeco, A.empty, this.heightOracle.setDoc(e.doc), [new X(0, 0, 0, e.doc.length)]);
    for (let s = 0; s < 2 && (this.viewport = this.getViewport(0, null), !!this.updateForViewport()); s++)
      ;
    this.updateViewportLines(), this.lineGaps = this.ensureLineGaps([]), this.lineGapDeco = P.set(this.lineGaps.map((s) => s.draw(this, !1))), this.scrollParent = t.scrollDOM, this.computeVisibleRanges();
  }
  updateForViewport() {
    let t = [this.viewport], { main: e } = this.state.selection;
    for (let i = 0; i <= 1; i++) {
      let s = i ? e.head : e.anchor;
      if (!t.some(({ from: r, to: o }) => s >= r && s <= o)) {
        let { from: r, to: o } = this.lineBlockAt(s);
        t.push(new we(r, o));
      }
    }
    return this.viewports = t.sort((i, s) => i.from - s.from), this.updateScaler();
  }
  updateScaler() {
    let t = this.scaler;
    return this.scaler = this.heightMap.height <= 7e6 ? Ci : Le.get(this.heightOracle, this.heightMap, this.viewports), t.eq(this.scaler) ? 0 : 2;
  }
  updateViewportLines() {
    this.viewportLines = [], this.heightMap.forEachLine(this.viewport.from, this.viewport.to, this.heightOracle.setDoc(this.state.doc), 0, 0, (t) => {
      this.viewportLines.push($t(t, this.scaler));
    });
  }
  update(t, e = null) {
    this.state = t.state;
    let i = this.stateDeco;
    this.stateDeco = vs(this.state);
    let s = t.changedRanges, r = X.extendWithRanges(s, Fo(i, this.stateDeco, t ? t.changes : W.empty(this.state.doc.length))), o = this.heightMap.height, l = this.scrolledToBottom ? null : this.scrollAnchorAt(this.scrollOffset);
    bs(), this.heightMap = this.heightMap.applyChanges(this.stateDeco, t.startState.doc, this.heightOracle.setDoc(this.state.doc), r), (this.heightMap.height != o || Ht) && (t.flags |= 2), l ? (this.scrollAnchorPos = t.changes.mapPos(l.from, -1), this.scrollAnchorHeight = l.top) : (this.scrollAnchorPos = -1, this.scrollAnchorHeight = o);
    let h = r.length ? this.mapViewport(this.viewport, t.changes) : this.viewport;
    (e && (e.range.head < h.from || e.range.head > h.to) || !this.viewportIsAppropriate(h)) && (h = this.getViewport(0, e));
    let a = h.from != this.viewport.from || h.to != this.viewport.to;
    this.viewport = h, t.flags |= this.updateForViewport(), (a || !t.changes.empty || t.flags & 2) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(this.mapLineGaps(this.lineGaps, t.changes))), t.flags |= this.computeVisibleRanges(t.changes), e && (this.scrollTarget = e), !this.mustEnforceCursorAssoc && (t.selectionSet || t.focusChanged) && t.view.lineWrapping && t.state.selection.main.empty && t.state.selection.main.assoc && !t.state.facet(Lr) && (this.mustEnforceCursorAssoc = !0);
  }
  measure() {
    let { view: t } = this, e = t.contentDOM, i = window.getComputedStyle(e), s = this.heightOracle, r = i.whiteSpace;
    this.defaultTextDirection = i.direction == "rtl" ? N.RTL : N.LTR;
    let o = this.heightOracle.mustRefreshForWrapping(r) || this.mustMeasureContent === "refresh", l = e.getBoundingClientRect(), h = o || this.mustMeasureContent || this.contentDOMHeight != l.height;
    this.contentDOMHeight = l.height, this.mustMeasureContent = !1;
    let a = 0, f = 0;
    if (l.width && l.height) {
      let { scaleX: k, scaleY: O } = Xs(e, l);
      (k > 5e-3 && Math.abs(this.scaleX - k) > 5e-3 || O > 5e-3 && Math.abs(this.scaleY - O) > 5e-3) && (this.scaleX = k, this.scaleY = O, a |= 16, o = h = !0);
    }
    let c = (parseInt(i.paddingTop) || 0) * this.scaleY, u = (parseInt(i.paddingBottom) || 0) * this.scaleY;
    (this.paddingTop != c || this.paddingBottom != u) && (this.paddingTop = c, this.paddingBottom = u, a |= 18), this.editorWidth != t.scrollDOM.clientWidth && (s.lineWrapping && (h = !0), this.editorWidth = t.scrollDOM.clientWidth, a |= 16);
    let d = Js(this.view.contentDOM, !1).y;
    d != this.scrollParent && (this.scrollParent = d, this.scrollAnchorHeight = -1, this.scrollOffset = 0);
    let g = this.getScrollOffset();
    this.scrollOffset != g && (this.scrollAnchorHeight = -1, this.scrollOffset = g), this.scrolledToBottom = tn(this.scrollParent || t.win);
    let p = (this.printing ? qo : zo)(e, this.paddingTop), m = p.top - this.pixelViewport.top, w = p.bottom - this.pixelViewport.bottom;
    this.pixelViewport = p;
    let S = this.pixelViewport.bottom > this.pixelViewport.top && this.pixelViewport.right > this.pixelViewport.left;
    if (S != this.inView && (this.inView = S, S && (h = !0)), !this.inView && !this.scrollTarget && !Ko(t.dom))
      return 0;
    let x = l.width;
    if ((this.contentDOMWidth != x || this.editorHeight != t.scrollDOM.clientHeight) && (this.contentDOMWidth = l.width, this.editorHeight = t.scrollDOM.clientHeight, a |= 16), h) {
      let k = t.docView.measureVisibleLineHeights(this.viewport);
      if (s.mustRefreshForHeights(k) && (o = !0), o || s.lineWrapping && Math.abs(x - this.contentDOMWidth) > s.charWidth) {
        let { lineHeight: O, charWidth: wt, textHeight: qn } = t.docView.measureTextSize();
        o = O > 0 && s.refresh(r, O, wt, qn, Math.max(5, x / wt), k), o && (t.docView.minWidth = 0, a |= 16);
      }
      m > 0 && w > 0 ? f = Math.max(m, w) : m < 0 && w < 0 && (f = Math.min(m, w)), bs();
      for (let O of this.viewports) {
        let wt = O.from == this.viewport.from ? k : t.docView.measureVisibleLineHeights(O);
        this.heightMap = (o ? $.empty().applyChanges(this.stateDeco, A.empty, this.heightOracle, [new X(0, 0, 0, t.state.doc.length)]) : this.heightMap).updateHeight(s, 0, o, new Io(O.from, wt));
      }
      Ht && (a |= 2);
    }
    let M = !this.viewportIsAppropriate(this.viewport, f) || this.scrollTarget && (this.scrollTarget.range.head < this.viewport.from || this.scrollTarget.range.head > this.viewport.to);
    return M && (a & 2 && (a |= this.updateScaler()), this.viewport = this.getViewport(f, this.scrollTarget), a |= this.updateForViewport()), (a & 2 || M) && this.updateViewportLines(), (this.lineGaps.length || this.viewport.to - this.viewport.from > 4e3) && this.updateLineGaps(this.ensureLineGaps(o ? [] : this.lineGaps, t)), a |= this.computeVisibleRanges(), this.mustEnforceCursorAssoc && (this.mustEnforceCursorAssoc = !1, t.docView.enforceCursorAssoc()), a;
  }
  get visibleTop() {
    return this.scaler.fromDOM(this.pixelViewport.top);
  }
  get visibleBottom() {
    return this.scaler.fromDOM(this.pixelViewport.bottom);
  }
  getViewport(t, e) {
    let i = 0.5 - Math.max(-0.5, Math.min(0.5, t / 1e3 / 2)), s = this.heightMap, r = this.heightOracle, { visibleTop: o, visibleBottom: l } = this, h = new we(s.lineAt(o - i * 1e3, B.ByHeight, r, 0, 0).from, s.lineAt(l + (1 - i) * 1e3, B.ByHeight, r, 0, 0).to);
    if (e) {
      let { head: a } = e.range;
      if (a < h.from || a > h.to) {
        let f = Math.min(this.editorHeight, this.pixelViewport.bottom - this.pixelViewport.top), c = s.lineAt(a, B.ByPos, r, 0, 0), u;
        e.y == "center" ? u = (c.top + c.bottom) / 2 - f / 2 : e.y == "start" || e.y == "nearest" && a < h.from ? u = c.top : u = c.bottom - f, h = new we(s.lineAt(u - 1e3 / 2, B.ByHeight, r, 0, 0).from, s.lineAt(u + f + 1e3 / 2, B.ByHeight, r, 0, 0).to);
      }
    }
    return h;
  }
  mapViewport(t, e) {
    let i = e.mapPos(t.from, -1), s = e.mapPos(t.to, 1);
    return new we(this.heightMap.lineAt(i, B.ByPos, this.heightOracle, 0, 0).from, this.heightMap.lineAt(s, B.ByPos, this.heightOracle, 0, 0).to);
  }
  // Checks if a given viewport covers the visible part of the
  // document and not too much beyond that.
  viewportIsAppropriate({ from: t, to: e }, i = 0) {
    if (!this.inView)
      return !0;
    let { top: s } = this.heightMap.lineAt(t, B.ByPos, this.heightOracle, 0, 0), { bottom: r } = this.heightMap.lineAt(e, B.ByPos, this.heightOracle, 0, 0), { visibleTop: o, visibleBottom: l } = this;
    return (t == 0 || s <= o - Math.max(10, Math.min(
      -i,
      250
      /* VP.MaxCoverMargin */
    ))) && (e == this.state.doc.length || r >= l + Math.max(10, Math.min(
      i,
      250
      /* VP.MaxCoverMargin */
    ))) && s > o - 2 * 1e3 && r < l + 2 * 1e3;
  }
  mapLineGaps(t, e) {
    if (!t.length || e.empty)
      return t;
    let i = [];
    for (let s of t)
      e.touchesRange(s.from, s.to) || i.push(new Je(e.mapPos(s.from), e.mapPos(s.to), s.size, s.displaySize));
    return i;
  }
  // Computes positions in the viewport where the start or end of a
  // line should be hidden, trying to reuse existing line gaps when
  // appropriate to avoid unneccesary redraws.
  // Uses crude character-counting for the positioning and sizing,
  // since actual DOM coordinates aren't always available and
  // predictable. Relies on generous margins (see LG.Margin) to hide
  // the artifacts this might produce from the user.
  ensureLineGaps(t, e) {
    let i = this.heightOracle.lineWrapping, s = i ? 1e4 : 2e3, r = s >> 1, o = s << 1;
    if (this.defaultTextDirection != N.LTR && !i)
      return [];
    let l = [], h = (f, c, u, d) => {
      if (c - f < r)
        return;
      let g = this.state.selection.main, p = [g.from];
      g.empty || p.push(g.to);
      for (let w of p)
        if (w > f && w < c) {
          h(f, w - 10, u, d), h(w + 10, c, u, d);
          return;
        }
      let m = Yo(t, (w) => w.from >= u.from && w.to <= u.to && Math.abs(w.from - f) < r && Math.abs(w.to - c) < r && !p.some((S) => w.from < S && w.to > S));
      if (!m) {
        if (c < u.to && e && i && e.visibleRanges.some((x) => x.from <= c && x.to >= c)) {
          let x = e.moveToLineBoundary(y.cursor(c), !1, !0).head;
          x > f && (c = x);
        }
        let w = this.gapSize(u, f, c, d), S = i || w < 2e6 ? w : 2e6;
        m = new Je(f, c, w, S);
      }
      l.push(m);
    }, a = (f) => {
      if (f.length < o || f.type != J.Text)
        return;
      let c = jo(f.from, f.to, this.stateDeco);
      if (c.total < o)
        return;
      let u = this.scrollTarget ? this.scrollTarget.range.head : null, d, g;
      if (i) {
        let p = s / this.heightOracle.lineLength * this.heightOracle.lineHeight, m, w;
        if (u != null) {
          let S = be(c, u), x = ((this.visibleBottom - this.visibleTop) / 2 + p) / f.height;
          m = S - x, w = S + x;
        } else
          m = (this.visibleTop - f.top - p) / f.height, w = (this.visibleBottom - f.top + p) / f.height;
        d = ye(c, m), g = ye(c, w);
      } else {
        let p = c.total * this.heightOracle.charWidth, m = s * this.heightOracle.charWidth, w = 0;
        if (p > 2e6)
          for (let O of t)
            O.from >= f.from && O.from < f.to && O.size != O.displaySize && O.from * this.heightOracle.charWidth + w < this.pixelViewport.left && (w = O.size - O.displaySize);
        let S = this.pixelViewport.left + w, x = this.pixelViewport.right + w, M, k;
        if (u != null) {
          let O = be(c, u), wt = ((x - S) / 2 + m) / p;
          M = O - wt, k = O + wt;
        } else
          M = (S - m) / p, k = (x + m) / p;
        d = ye(c, M), g = ye(c, k);
      }
      d > f.from && h(f.from, d, f, c), g < f.to && h(g, f.to, f, c);
    };
    for (let f of this.viewportLines)
      Array.isArray(f.type) ? f.type.forEach(a) : a(f);
    return l;
  }
  gapSize(t, e, i, s) {
    let r = be(s, i) - be(s, e);
    return this.heightOracle.lineWrapping ? t.height * r : s.total * this.heightOracle.charWidth * r;
  }
  updateLineGaps(t) {
    Je.same(t, this.lineGaps) || (this.lineGaps = t, this.lineGapDeco = P.set(t.map((e) => e.draw(this, this.heightOracle.lineWrapping))));
  }
  computeVisibleRanges(t) {
    let e = this.stateDeco;
    this.lineGaps.length && (e = e.concat(this.lineGapDeco));
    let i = [];
    T.spans(e, this.viewport.from, this.viewport.to, {
      span(r, o) {
        i.push({ from: r, to: o });
      },
      point() {
      }
    }, 20);
    let s = 0;
    if (i.length != this.visibleRanges.length)
      s = 12;
    else
      for (let r = 0; r < i.length && !(s & 8); r++) {
        let o = this.visibleRanges[r], l = i[r];
        (o.from != l.from || o.to != l.to) && (s |= 4, t && t.mapPos(o.from, -1) == l.from && t.mapPos(o.to, 1) == l.to || (s |= 8));
      }
    return this.visibleRanges = i, s;
  }
  lineBlockAt(t) {
    return t >= this.viewport.from && t <= this.viewport.to && this.viewportLines.find((e) => e.from <= t && e.to >= t) || $t(this.heightMap.lineAt(t, B.ByPos, this.heightOracle, 0, 0), this.scaler);
  }
  lineBlockAtHeight(t) {
    return t >= this.viewportLines[0].top && t <= this.viewportLines[this.viewportLines.length - 1].bottom && this.viewportLines.find((e) => e.top <= t && e.bottom >= t) || $t(this.heightMap.lineAt(this.scaler.fromDOM(t), B.ByHeight, this.heightOracle, 0, 0), this.scaler);
  }
  getScrollOffset() {
    return this.scrollParent == this.view.scrollDOM ? this.scrollParent.scrollTop * this.scaleY : (this.scrollParent ? this.scrollParent.getBoundingClientRect().top : 0) - this.view.contentDOM.getBoundingClientRect().top;
  }
  scrollAnchorAt(t) {
    let e = this.lineBlockAtHeight(t + 12 - this.paddingTop);
    return e.from >= this.viewport.from || this.viewportLines[0].top - t > 200 ? e : this.viewportLines[0];
  }
  elementAtHeight(t) {
    return $t(this.heightMap.blockAt(this.scaler.fromDOM(t), this.heightOracle, 0, 0), this.scaler);
  }
  get docHeight() {
    return this.scaler.toDOM(this.heightMap.height);
  }
  get contentHeight() {
    return this.docHeight + this.paddingTop + this.paddingBottom;
  }
}
class we {
  constructor(t, e) {
    this.from = t, this.to = e;
  }
}
function jo(n, t, e) {
  let i = [], s = n, r = 0;
  return T.spans(e, n, t, {
    span() {
    },
    point(o, l) {
      o > s && (i.push({ from: s, to: o }), r += o - s), s = l;
    }
  }, 20), s < t && (i.push({ from: s, to: t }), r += t - s), { total: r, ranges: i };
}
function ye({ total: n, ranges: t }, e) {
  if (e <= 0)
    return t[0].from;
  if (e >= 1)
    return t[t.length - 1].to;
  let i = Math.floor(n * e);
  for (let s = 0; ; s++) {
    let { from: r, to: o } = t[s], l = o - r;
    if (i <= l)
      return r + i;
    i -= l;
  }
}
function be(n, t) {
  let e = 0;
  for (let { from: i, to: s } of n.ranges) {
    if (t <= s) {
      e += t - i;
      break;
    }
    e += s - i;
  }
  return e / n.total;
}
function Yo(n, t) {
  for (let e of n)
    if (t(e))
      return e;
}
const Ci = {
  toDOM(n) {
    return n;
  },
  fromDOM(n) {
    return n;
  },
  scale: 1,
  eq(n) {
    return n == this;
  }
};
function vs(n) {
  let t = n.facet(Ne).filter((i) => typeof i != "function"), e = n.facet(Fi).filter((i) => typeof i != "function");
  return e.length && t.push(T.join(e)), t;
}
class Le {
  constructor(t, e) {
    this.scale = t, this.viewports = e;
  }
  static get(t, e, i) {
    let s = 0, r = 0, o = 0, l = i.map(({ from: a, to: f }) => {
      let c = e.lineAt(a, B.ByPos, t, 0, 0).top, u = e.lineAt(f, B.ByPos, t, 0, 0).bottom;
      return s += u - c, { from: a, to: f, top: c, bottom: u, domTop: 0, domBottom: 0 };
    });
    if (e.height - s < 10)
      return Ci;
    let h = (7e6 - s) / (e.height - s);
    for (let a of l)
      a.domTop = o + (a.top - r) * h, o = a.domBottom = a.domTop + (a.bottom - a.top), r = a.bottom;
    return new Le(h, l);
  }
  toDOM(t) {
    for (let e = 0, i = 0, s = 0; ; e++) {
      let r = e < this.viewports.length ? this.viewports[e] : null;
      if (!r || t < r.top)
        return s + (t - i) * this.scale;
      if (t <= r.bottom)
        return r.domTop + (t - r.top);
      i = r.bottom, s = r.domBottom;
    }
  }
  fromDOM(t) {
    for (let e = 0, i = 0, s = 0; ; e++) {
      let r = e < this.viewports.length ? this.viewports[e] : null;
      if (!r || t < r.domTop)
        return i + (t - s) / this.scale;
      if (t <= r.domBottom)
        return r.top + (t - r.domTop);
      i = r.bottom, s = r.domBottom;
    }
  }
  eq(t) {
    return t instanceof Le ? this.scale == t.scale && this.viewports.length == t.viewports.length && this.viewports.every((e, i) => e.from == t.viewports[i].from && e.to == t.viewports[i].to) : !1;
  }
}
function $t(n, t) {
  if (t.scale == 1)
    return n;
  let e = t.toDOM(n.top), i = t.toDOM(n.bottom);
  return new Q(n.from, n.length, e, i - e, Array.isArray(n._content) ? n._content.map((s) => $t(s, t)) : n._content);
}
const xe = /* @__PURE__ */ v.define({ combine: (n) => n.join(" ") }), Ai = /* @__PURE__ */ v.define({ combine: (n) => n.indexOf(!0) > -1 }), Mi = /* @__PURE__ */ Lt.newName(), Fn = /* @__PURE__ */ Lt.newName(), Vn = /* @__PURE__ */ Lt.newName(), zn = { "&light": "." + Fn, "&dark": "." + Vn };
function Oi(n, t, e) {
  return new Lt(t, {
    finish(i) {
      return /&/.test(i) ? i.replace(/&\w*/, (s) => {
        if (s == "&")
          return n;
        if (!e || !e[s])
          throw new RangeError(`Unsupported selector: ${s}`);
        return e[s];
      }) : n + " " + i;
    }
  });
}
const Uo = /* @__PURE__ */ Oi("." + Mi, {
  "&": {
    position: "relative !important",
    boxSizing: "border-box",
    "&.cm-focused": {
      // Provide a simple default outline to make sure a focused
      // editor is visually distinct. Can't leave the default behavior
      // because that will apply to the content element, which is
      // inside the scrollable container and doesn't include the
      // gutters. We also can't use an 'auto' outline, since those
      // are, for some reason, drawn behind the element content, which
      // will cause things like the active line background to cover
      // the outline (#297).
      outline: "1px dotted #212121"
    },
    display: "flex !important",
    flexDirection: "column"
  },
  ".cm-scroller": {
    display: "flex !important",
    alignItems: "flex-start !important",
    fontFamily: "monospace",
    lineHeight: 1.4,
    height: "100%",
    overflowX: "auto",
    position: "relative",
    zIndex: 0,
    overflowAnchor: "none"
  },
  ".cm-content": {
    margin: 0,
    flexGrow: 2,
    flexShrink: 0,
    display: "block",
    whiteSpace: "pre",
    wordWrap: "normal",
    // Issue #456
    boxSizing: "border-box",
    minHeight: "100%",
    padding: "4px 0",
    outline: "none",
    "&[contenteditable=true]": {
      WebkitUserModify: "read-write-plaintext-only"
    }
  },
  ".cm-lineWrapping": {
    whiteSpace_fallback: "pre-wrap",
    // For IE
    whiteSpace: "break-spaces",
    wordBreak: "break-word",
    // For Safari, which doesn't support overflow-wrap: anywhere
    overflowWrap: "anywhere",
    flexShrink: 1
  },
  "&light .cm-content": { caretColor: "black" },
  "&dark .cm-content": { caretColor: "white" },
  ".cm-line": {
    display: "block",
    padding: "0 2px 0 6px"
  },
  ".cm-layer": {
    userSelect: "none",
    // #1708
    position: "absolute",
    left: 0,
    top: 0,
    contain: "size style",
    "& > *": {
      position: "absolute"
    }
  },
  "&light .cm-selectionBackground": {
    background: "#d9d9d9"
  },
  "&dark .cm-selectionBackground": {
    background: "#222"
  },
  "&light.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#d7d4f0"
  },
  "&dark.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": {
    background: "#233"
  },
  ".cm-cursorLayer": {
    pointerEvents: "none"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer": {
    animation: "steps(1) cm-blink 1.2s infinite"
  },
  // Two animations defined so that we can switch between them to
  // restart the animation without forcing another style
  // recomputation.
  "@keyframes cm-blink": { "0%": {}, "50%": { opacity: 0 }, "100%": {} },
  "@keyframes cm-blink2": { "0%": {}, "50%": { opacity: 0 }, "100%": {} },
  ".cm-cursor, .cm-dropCursor": {
    borderLeft: "1.2px solid black",
    marginLeft: "-0.6px",
    pointerEvents: "none"
  },
  ".cm-cursor": {
    display: "none"
  },
  "&dark .cm-cursor": {
    borderLeftColor: "#ddd"
  },
  ".cm-selectionHandle": {
    backgroundColor: "currentColor",
    width: "1.5px"
  },
  ".cm-selectionHandle-start::before, .cm-selectionHandle-end::before": {
    content: '""',
    backgroundColor: "inherit",
    borderRadius: "50%",
    width: "8px",
    height: "8px",
    position: "absolute",
    left: "-3.25px"
  },
  ".cm-selectionHandle-start::before": { top: "-8px" },
  ".cm-selectionHandle-end::before": { bottom: "-8px" },
  ".cm-dropCursor": {
    position: "absolute"
  },
  "&.cm-focused > .cm-scroller > .cm-cursorLayer .cm-cursor": {
    display: "block"
  },
  ".cm-iso": {
    unicodeBidi: "isolate"
  },
  ".cm-announced": {
    position: "fixed",
    top: "-10000px"
  },
  "@media print": {
    ".cm-announced": { display: "none" }
  },
  "&light .cm-activeLine": { backgroundColor: "#cceeff44" },
  "&dark .cm-activeLine": { backgroundColor: "#99eeff33" },
  "&light .cm-specialChar": { color: "red" },
  "&dark .cm-specialChar": { color: "#f78" },
  ".cm-gutters": {
    flexShrink: 0,
    display: "flex",
    height: "100%",
    boxSizing: "border-box",
    zIndex: 200
  },
  ".cm-gutters-before": { insetInlineStart: 0 },
  ".cm-gutters-after": { insetInlineEnd: 0 },
  "&light .cm-gutters": {
    backgroundColor: "#f5f5f5",
    color: "#6c6c6c",
    border: "0px solid #ddd",
    "&.cm-gutters-before": { borderRightWidth: "1px" },
    "&.cm-gutters-after": { borderLeftWidth: "1px" }
  },
  "&dark .cm-gutters": {
    backgroundColor: "#333338",
    color: "#ccc"
  },
  ".cm-gutter": {
    display: "flex !important",
    // Necessary -- prevents margin collapsing
    flexDirection: "column",
    flexShrink: 0,
    boxSizing: "border-box",
    minHeight: "100%",
    overflow: "hidden"
  },
  ".cm-gutterElement": {
    boxSizing: "border-box"
  },
  ".cm-lineNumbers .cm-gutterElement": {
    padding: "0 3px 0 5px",
    minWidth: "20px",
    textAlign: "right",
    whiteSpace: "nowrap"
  },
  "&light .cm-activeLineGutter": {
    backgroundColor: "#e2f2ff"
  },
  "&dark .cm-activeLineGutter": {
    backgroundColor: "#222227"
  },
  ".cm-panels": {
    boxSizing: "border-box",
    position: "sticky",
    left: 0,
    right: 0,
    zIndex: 300
  },
  "&light .cm-panels": {
    backgroundColor: "#f5f5f5",
    color: "black"
  },
  ".cm-panels-top": { top: "0" },
  ".cm-panels-bottom": { bottom: "0" },
  "&light .cm-panels-top": {
    borderBottom: "1px solid #ddd"
  },
  "&light .cm-panels-bottom": {
    borderTop: "1px solid #ddd"
  },
  "&dark .cm-panels": {
    backgroundColor: "#333338",
    color: "white"
  },
  ".cm-dialog": {
    padding: "2px 19px 4px 6px",
    position: "relative",
    "& label": { fontSize: "80%" }
  },
  ".cm-dialog-close": {
    position: "absolute",
    top: "3px",
    right: "4px",
    backgroundColor: "inherit",
    border: "none",
    font: "inherit",
    fontSize: "14px",
    padding: "0"
  },
  ".cm-tab": {
    display: "inline-block",
    overflow: "hidden",
    verticalAlign: "bottom"
  },
  ".cm-widgetBuffer": {
    verticalAlign: "baseline",
    height: "1em",
    width: 0,
    display: "inline"
  },
  ".cm-placeholder": {
    color: "#888",
    display: "inline-block",
    verticalAlign: "top",
    userSelect: "none"
  },
  ".cm-highlightSpace": {
    background: "radial-gradient(circle at 50% 55%, #aaa 20%, transparent 0) no-repeat",
    backgroundSize: ".4em",
    backgroundPosition: "calc(min(50%, 0px)) center"
  },
  ".cm-highlightTab": {
    backgroundImage: `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="20"><path stroke="%23888" stroke-width="1" fill="none" d="M1 10H196L190 5M190 15L196 10M197 4L197 16"/></svg>')`,
    backgroundSize: "auto 100%",
    backgroundPosition: "right 90%",
    backgroundRepeat: "no-repeat"
  },
  ".cm-trailingSpace": {
    backgroundColor: "#ff332255"
  },
  ".cm-button": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    padding: ".2em 1em",
    borderRadius: "1px"
  },
  "&light .cm-button": {
    backgroundImage: "linear-gradient(#eff1f5, #d9d9df)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#b4b4b4, #d0d3d6)"
    }
  },
  "&dark .cm-button": {
    backgroundImage: "linear-gradient(#393939, #111)",
    border: "1px solid #888",
    "&:active": {
      backgroundImage: "linear-gradient(#111, #333)"
    }
  },
  ".cm-textfield": {
    verticalAlign: "middle",
    color: "inherit",
    fontSize: "70%",
    border: "1px solid silver",
    padding: ".2em .5em"
  },
  "&light .cm-textfield": {
    backgroundColor: "white"
  },
  "&dark .cm-textfield": {
    border: "1px solid #555",
    backgroundColor: "inherit"
  }
}, zn), Go = {
  childList: !0,
  characterData: !0,
  subtree: !0,
  attributes: !0,
  characterDataOldValue: !0
}, Qe = b.ie && b.ie_version <= 11;
class Xo {
  constructor(t) {
    this.view = t, this.active = !1, this.editContext = null, this.selectionRange = new Sr(), this.selectionChanged = !1, this.delayedFlush = -1, this.resizeTimeout = -1, this.queue = [], this.delayedAndroidKey = null, this.flushingAndroidKey = -1, this.lastChange = 0, this.scrollTargets = [], this.intersection = null, this.resizeScroll = null, this.intersecting = !1, this.gapIntersection = null, this.gaps = [], this.printQuery = null, this.parentCheck = -1, this.dom = t.contentDOM, this.observer = new MutationObserver((e) => {
      for (let i of e)
        this.queue.push(i);
      (b.ie && b.ie_version <= 11 || b.ios && t.composing) && e.some((i) => i.type == "childList" && i.removedNodes.length || i.type == "characterData" && i.oldValue.length > i.target.nodeValue.length) ? this.flushSoon() : this.flush();
    }), window.EditContext && b.android && t.constructor.EDIT_CONTEXT !== !1 && // Chrome <126 doesn't support inverted selections in edit context (#1392)
    !(b.chrome && b.chrome_version < 126) && (this.editContext = new Qo(t), t.state.facet(rt) && (t.contentDOM.editContext = this.editContext.editContext)), Qe && (this.onCharData = (e) => {
      this.queue.push({
        target: e.target,
        type: "characterData",
        oldValue: e.prevValue
      }), this.flushSoon();
    }), this.onSelectionChange = this.onSelectionChange.bind(this), this.onResize = this.onResize.bind(this), this.onPrint = this.onPrint.bind(this), this.onScroll = this.onScroll.bind(this), window.matchMedia && (this.printQuery = window.matchMedia("print")), typeof ResizeObserver == "function" && (this.resizeScroll = new ResizeObserver(() => {
      var e;
      ((e = this.view.docView) === null || e === void 0 ? void 0 : e.lastUpdate) < Date.now() - 75 && this.onResize();
    }), this.resizeScroll.observe(t.scrollDOM)), this.addWindowListeners(this.win = t.win), this.start(), typeof IntersectionObserver == "function" && (this.intersection = new IntersectionObserver((e) => {
      this.parentCheck < 0 && (this.parentCheck = setTimeout(this.listenForScroll.bind(this), 1e3)), e.length > 0 && e[e.length - 1].intersectionRatio > 0 != this.intersecting && (this.intersecting = !this.intersecting, this.intersecting != this.view.inView && this.onScrollChanged(document.createEvent("Event")));
    }, { threshold: [0, 1e-3] }), this.intersection.observe(this.dom), this.gapIntersection = new IntersectionObserver((e) => {
      e.length > 0 && e[e.length - 1].intersectionRatio > 0 && this.onScrollChanged(document.createEvent("Event"));
    }, {})), this.listenForScroll(), this.readSelectionRange();
  }
  onScrollChanged(t) {
    this.view.inputState.runHandlers("scroll", t), this.intersecting && this.view.measure();
  }
  onScroll(t) {
    this.intersecting && this.flush(this.pendingRecords().length > 0), this.editContext && this.view.requestMeasure(this.editContext.measureReq), this.onScrollChanged(t);
  }
  onResize() {
    this.resizeTimeout < 0 && (this.resizeTimeout = setTimeout(() => {
      this.resizeTimeout = -1, this.view.requestMeasure();
    }, 50));
  }
  onPrint(t) {
    (t.type == "change" || !t.type) && !t.matches || (this.view.viewState.printing = !0, this.view.measure(), setTimeout(() => {
      this.view.viewState.printing = !1, this.view.requestMeasure();
    }, 500));
  }
  updateGaps(t) {
    if (this.gapIntersection && (t.length != this.gaps.length || this.gaps.some((e, i) => e != t[i]))) {
      this.gapIntersection.disconnect();
      for (let e of t)
        this.gapIntersection.observe(e);
      this.gaps = t;
    }
  }
  onSelectionChange(t) {
    let e = this.selectionChanged;
    if (!this.readSelectionRange() || this.delayedAndroidKey)
      return;
    let { view: i } = this, s = this.selectionRange;
    if (i.state.facet(rt) ? i.root.activeElement != this.dom : !Xt(this.dom, s))
      return;
    let r = s.anchorNode && i.docView.tile.nearest(s.anchorNode);
    if (r && r.isWidget() && r.widget.ignoreEvent(t)) {
      e || (this.selectionChanged = !1);
      return;
    }
    (b.ie && b.ie_version <= 11 || b.android && b.chrome) && !i.state.selection.main.empty && // (Selection.isCollapsed isn't reliable on IE)
    s.focusNode && Qt(s.focusNode, s.focusOffset, s.anchorNode, s.anchorOffset) ? this.flushSoon() : this.flush(!1);
  }
  readSelectionRange() {
    let { view: t } = this, e = ne(t.root);
    if (!e)
      return !1;
    let i = b.safari && t.root.nodeType == 11 && t.root.activeElement == this.dom && Jo(this.view, e) || e;
    if (!i || this.selectionRange.eq(i))
      return !1;
    let s = Xt(this.dom, i);
    return s && !this.selectionChanged && t.inputState.lastFocusTime > Date.now() - 200 && t.inputState.lastTouchTime < Date.now() - 300 && kr(this.dom, i) ? (this.view.inputState.lastFocusTime = 0, t.docView.updateSelection(), !1) : (this.selectionRange.setRange(i), s && (this.selectionChanged = !0), !0);
  }
  setSelectionRange(t, e) {
    this.selectionRange.set(t.node, t.offset, e.node, e.offset), this.selectionChanged = !1;
  }
  clearSelectionRange() {
    this.selectionRange.set(null, 0, null, 0);
  }
  listenForScroll() {
    this.parentCheck = -1;
    let t = 0, e = null;
    for (let i = this.dom; i; )
      if (H(i))
        !e && t < this.scrollTargets.length && this.scrollTargets[t] == i ? t++ : e || (e = this.scrollTargets.slice(0, t)), e && e.push(i), i = i.assignedSlot || i.parentNode;
      else if (i.nodeType == 11)
        i = i.host;
      else
        break;
    if (t < this.scrollTargets.length && !e && (e = this.scrollTargets.slice(0, t)), e) {
      for (let i of this.scrollTargets)
        i.removeEventListener("scroll", this.onScroll);
      for (let i of this.scrollTargets = e)
        i.addEventListener("scroll", this.onScroll);
    }
  }
  ignore(t) {
    if (!this.active)
      return t();
    try {
      return this.stop(), t();
    } finally {
      this.start(), this.clear();
    }
  }
  start() {
    this.active || (this.observer.observe(this.dom, Go), Qe && this.dom.addEventListener("DOMCharacterDataModified", this.onCharData), this.active = !0);
  }
  stop() {
    this.active && (this.active = !1, this.observer.disconnect(), Qe && this.dom.removeEventListener("DOMCharacterDataModified", this.onCharData));
  }
  // Throw away any pending changes
  clear() {
    this.processRecords(), this.queue.length = 0, this.selectionChanged = !1;
  }
  // Chrome Android, especially in combination with GBoard, not only
  // doesn't reliably fire regular key events, but also often
  // surrounds the effect of enter or backspace with a bunch of
  // composition events that, when interrupted, cause text duplication
  // or other kinds of corruption. This hack makes the editor back off
  // from handling DOM changes for a moment when such a key is
  // detected (via beforeinput or keydown), and then tries to flush
  // them or, if that has no effect, dispatches the given key.
  delayAndroidKey(t, e) {
    var i;
    if (!this.delayedAndroidKey) {
      let s = () => {
        let r = this.delayedAndroidKey;
        r && (this.clearDelayedAndroidKey(), this.view.inputState.lastKeyCode = r.keyCode, this.view.inputState.lastKeyTime = Date.now(), !this.flush() && r.force && Bt(this.dom, r.key, r.keyCode));
      };
      this.flushingAndroidKey = this.view.win.requestAnimationFrame(s);
    }
    (!this.delayedAndroidKey || t == "Enter") && (this.delayedAndroidKey = {
      key: t,
      keyCode: e,
      // Only run the key handler when no changes are detected if
      // this isn't coming right after another change, in which case
      // it is probably part of a weird chain of updates, and should
      // be ignored if it returns the DOM to its previous state.
      force: this.lastChange < Date.now() - 50 || !!(!((i = this.delayedAndroidKey) === null || i === void 0) && i.force)
    });
  }
  clearDelayedAndroidKey() {
    this.win.cancelAnimationFrame(this.flushingAndroidKey), this.delayedAndroidKey = null, this.flushingAndroidKey = -1;
  }
  flushSoon() {
    this.delayedFlush < 0 && (this.delayedFlush = this.view.win.requestAnimationFrame(() => {
      this.delayedFlush = -1, this.flush();
    }));
  }
  forceFlush() {
    this.delayedFlush >= 0 && (this.view.win.cancelAnimationFrame(this.delayedFlush), this.delayedFlush = -1), this.flush();
  }
  pendingRecords() {
    for (let t of this.observer.takeRecords())
      this.queue.push(t);
    return this.queue;
  }
  processRecords() {
    let t = this.pendingRecords();
    t.length && (this.queue = []);
    let e = -1, i = -1, s = !1;
    for (let r of t) {
      let o = this.readMutation(r);
      o && (o.typeOver && (s = !0), e == -1 ? { from: e, to: i } = o : (e = Math.min(o.from, e), i = Math.max(o.to, i)));
    }
    return { from: e, to: i, typeOver: s };
  }
  readChange() {
    let { from: t, to: e, typeOver: i } = this.processRecords(), s = this.selectionChanged && Xt(this.dom, this.selectionRange);
    if (t < 0 && !s)
      return null;
    t > -1 && (this.lastChange = Date.now()), this.view.inputState.lastFocusTime = 0, this.selectionChanged = !1;
    let r = new uo(this.view, t, e, i);
    return this.view.docView.domChanged = { newSel: r.newSel ? r.newSel.main : null }, r;
  }
  // Apply pending changes, if any
  flush(t = !0) {
    if (this.delayedFlush >= 0 || this.delayedAndroidKey)
      return !1;
    t && this.readSelectionRange();
    let e = this.selectionChanged, i = this.readChange();
    if (!i)
      return this.view.requestMeasure(), !1;
    let s = this.view.state, r = Tn(this.view, i);
    return this.view.state == s && (i.domChanged || e) && this.view.update([]), r;
  }
  readMutation(t) {
    let e = this.view.docView.tile.nearest(t.target);
    if (!e || e.isWidget())
      return null;
    if (e.markDirty(t.type == "attributes"), t.type == "childList") {
      let i = ks(e, t.previousSibling || t.target.previousSibling, -1), s = ks(e, t.nextSibling || t.target.nextSibling, 1);
      return {
        from: i ? e.posAfter(i) : e.posAtStart,
        to: s ? e.posBefore(s) : e.posAtEnd,
        typeOver: !1
      };
    } else return t.type == "characterData" ? { from: e.posAtStart, to: e.posAtEnd, typeOver: t.target.nodeValue == t.oldValue } : null;
  }
  setWindow(t) {
    t != this.win && (this.removeWindowListeners(this.win), this.win = t, this.addWindowListeners(this.win));
  }
  addWindowListeners(t) {
    t.addEventListener("resize", this.onResize), this.printQuery ? this.printQuery.addEventListener ? this.printQuery.addEventListener("change", this.onPrint) : this.printQuery.addListener(this.onPrint) : t.addEventListener("beforeprint", this.onPrint), t.addEventListener("scroll", this.onScroll), t.document.addEventListener("selectionchange", this.onSelectionChange);
  }
  removeWindowListeners(t) {
    t.removeEventListener("scroll", this.onScroll), t.removeEventListener("resize", this.onResize), this.printQuery ? this.printQuery.removeEventListener ? this.printQuery.removeEventListener("change", this.onPrint) : this.printQuery.removeListener(this.onPrint) : t.removeEventListener("beforeprint", this.onPrint), t.document.removeEventListener("selectionchange", this.onSelectionChange);
  }
  update(t) {
    this.editContext && (this.editContext.update(t), t.startState.facet(rt) != t.state.facet(rt) && (t.view.contentDOM.editContext = t.state.facet(rt) ? this.editContext.editContext : null));
  }
  destroy() {
    var t, e, i;
    this.stop(), (t = this.intersection) === null || t === void 0 || t.disconnect(), (e = this.gapIntersection) === null || e === void 0 || e.disconnect(), (i = this.resizeScroll) === null || i === void 0 || i.disconnect();
    for (let s of this.scrollTargets)
      s.removeEventListener("scroll", this.onScroll);
    this.removeWindowListeners(this.win), clearTimeout(this.parentCheck), clearTimeout(this.resizeTimeout), this.win.cancelAnimationFrame(this.delayedFlush), this.win.cancelAnimationFrame(this.flushingAndroidKey), this.editContext && (this.view.contentDOM.editContext = null, this.editContext.destroy());
  }
}
function ks(n, t, e) {
  for (; t; ) {
    let i = E.get(t);
    if (i && i.parent == n)
      return i;
    let s = t.parentNode;
    t = s != n.dom ? s : e > 0 ? t.nextSibling : t.previousSibling;
  }
  return null;
}
function Cs(n, t) {
  let e = t.startContainer, i = t.startOffset, s = t.endContainer, r = t.endOffset, o = n.docView.domAtPos(n.state.selection.main.anchor, 1);
  return Qt(o.node, o.offset, s, r) && ([e, i, s, r] = [s, r, e, i]), { anchorNode: e, anchorOffset: i, focusNode: s, focusOffset: r };
}
function Jo(n, t) {
  if (t.getComposedRanges) {
    let s = t.getComposedRanges(n.root)[0];
    if (s)
      return Cs(n, s);
  }
  let e = null;
  function i(s) {
    s.preventDefault(), s.stopImmediatePropagation(), e = s.getTargetRanges()[0];
  }
  return n.contentDOM.addEventListener("beforeinput", i, !0), n.dom.ownerDocument.execCommand("indent"), n.contentDOM.removeEventListener("beforeinput", i, !0), e ? Cs(n, e) : null;
}
class Qo {
  constructor(t) {
    this.from = 0, this.to = 0, this.pendingContextChange = null, this.handlers = /* @__PURE__ */ Object.create(null), this.composing = null, this.resetRange(t.state);
    let e = this.editContext = new window.EditContext({
      text: t.state.doc.sliceString(this.from, this.to),
      selectionStart: this.toContextPos(Math.max(this.from, Math.min(this.to, t.state.selection.main.anchor))),
      selectionEnd: this.toContextPos(t.state.selection.main.head)
    });
    this.handlers.textupdate = (i) => {
      let s = t.state.selection.main, { anchor: r, head: o } = s, l = this.toEditorPos(i.updateRangeStart), h = this.toEditorPos(i.updateRangeEnd);
      t.inputState.composing >= 0 && !this.composing && (this.composing = { contextBase: i.updateRangeStart, editorBase: l, drifted: !1 });
      let a = h - l > i.text.length;
      l == this.from && r < this.from ? l = r : h == this.to && r > this.to && (h = r);
      let f = Dn(t.state.sliceDoc(l, h), i.text, (a ? s.from : s.to) - l, a ? "end" : null);
      if (!f) {
        let u = y.single(this.toEditorPos(i.selectionStart), this.toEditorPos(i.selectionEnd));
        vi(u, s) || t.dispatch({ selection: u, userEvent: "select" });
        return;
      }
      let c = {
        from: f.from + l,
        to: f.toA + l,
        insert: A.of(i.text.slice(f.from, f.toB).split(`
`))
      };
      if ((b.mac || b.android) && c.from == o - 1 && /^\. ?$/.test(i.text) && t.contentDOM.getAttribute("autocorrect") == "off" && (c = { from: l, to: h, insert: A.of([i.text.replace(".", " ")]) }), this.pendingContextChange = c, !t.state.readOnly) {
        let u = this.to - this.from + (c.to - c.from + c.insert.length);
        Vi(t, c, y.single(this.toEditorPos(i.selectionStart, u), this.toEditorPos(i.selectionEnd, u)));
      }
      this.pendingContextChange && (this.revertPending(t.state), this.setSelection(t.state)), c.from < c.to && !c.insert.length && t.inputState.composing >= 0 && !/[\\p{Alphabetic}\\p{Number}_]/.test(e.text.slice(Math.max(0, i.updateRangeStart - 1), Math.min(e.text.length, i.updateRangeStart + 1))) && this.handlers.compositionend(i);
    }, this.handlers.characterboundsupdate = (i) => {
      let s = [], r = null;
      for (let o = this.toEditorPos(i.rangeStart), l = this.toEditorPos(i.rangeEnd); o < l; o++) {
        let h = t.coordsForChar(o);
        r = h && new DOMRect(h.left, h.top, h.right - h.left, h.bottom - h.top) || r || new DOMRect(), s.push(r);
      }
      e.updateCharacterBounds(i.rangeStart, s);
    }, this.handlers.textformatupdate = (i) => {
      let s = [];
      for (let r of i.getTextFormats()) {
        let o = r.underlineStyle, l = r.underlineThickness;
        if (!/none/i.test(o) && !/none/i.test(l)) {
          let h = this.toEditorPos(r.rangeStart), a = this.toEditorPos(r.rangeEnd);
          if (h < a) {
            let f = `text-decoration: underline ${/^[a-z]/.test(o) ? o + " " : o == "Dashed" ? "dashed " : o == "Squiggle" ? "wavy " : ""}${/thin/i.test(l) ? 1 : 2}px`;
            s.push(P.mark({ attributes: { style: f } }).range(h, a));
          }
        }
      }
      t.dispatch({ effects: wn.of(P.set(s)) });
    }, this.handlers.compositionstart = () => {
      t.inputState.composing < 0 && (t.inputState.composing = 0, t.inputState.compositionFirstChange = !0);
    }, this.handlers.compositionend = () => {
      if (t.inputState.composing = -1, t.inputState.compositionFirstChange = null, this.composing) {
        let { drifted: i } = this.composing;
        this.composing = null, i && this.reset(t.state);
      }
    };
    for (let i in this.handlers)
      e.addEventListener(i, this.handlers[i]);
    this.measureReq = { read: (i) => {
      let s = ne(i.root);
      s && s.rangeCount && this.editContext.updateSelectionBounds(s.getRangeAt(0).getBoundingClientRect());
    } };
  }
  applyEdits(t) {
    let e = 0, i = !1, s = this.pendingContextChange;
    return t.changes.iterChanges((r, o, l, h, a) => {
      if (i)
        return;
      let f = a.length - (o - r);
      if (s && o >= s.to)
        if (s.from == r && s.to == o && s.insert.eq(a)) {
          s = this.pendingContextChange = null, e += f, this.to += f;
          return;
        } else
          s = null, this.revertPending(t.state);
      if (r += e, o += e, o <= this.from)
        this.from += f, this.to += f;
      else if (r < this.to) {
        if (r < this.from || o > this.to || this.to - this.from + a.length > 3e4) {
          i = !0;
          return;
        }
        this.editContext.updateText(this.toContextPos(r), this.toContextPos(o), a.toString()), this.to += f;
      }
      e += f;
    }), s && !i && this.revertPending(t.state), !i;
  }
  update(t) {
    let e = this.pendingContextChange, i = t.startState.selection.main;
    this.composing && (this.composing.drifted || !t.changes.touchesRange(i.from, i.to) && t.transactions.some((s) => !s.isUserEvent("input.type") && s.changes.touchesRange(this.from, this.to))) ? (this.composing.drifted = !0, this.composing.editorBase = t.changes.mapPos(this.composing.editorBase)) : !this.applyEdits(t) || !this.rangeIsValid(t.state) ? (this.pendingContextChange = null, this.reset(t.state)) : (t.docChanged || t.selectionSet || e) && this.setSelection(t.state), (t.geometryChanged || t.docChanged || t.selectionSet) && t.view.requestMeasure(this.measureReq);
  }
  resetRange(t) {
    let { head: e } = t.selection.main;
    this.from = Math.max(
      0,
      e - 1e4
      /* CxVp.Margin */
    ), this.to = Math.min(
      t.doc.length,
      e + 1e4
      /* CxVp.Margin */
    );
  }
  reset(t) {
    this.resetRange(t), this.editContext.updateText(0, this.editContext.text.length, t.doc.sliceString(this.from, this.to)), this.setSelection(t);
  }
  revertPending(t) {
    let e = this.pendingContextChange;
    this.pendingContextChange = null, this.editContext.updateText(this.toContextPos(e.from), this.toContextPos(e.from + e.insert.length), t.doc.sliceString(e.from, e.to));
  }
  setSelection(t) {
    let { main: e } = t.selection, i = this.toContextPos(Math.max(this.from, Math.min(this.to, e.anchor))), s = this.toContextPos(e.head);
    (this.editContext.selectionStart != i || this.editContext.selectionEnd != s) && this.editContext.updateSelection(i, s);
  }
  rangeIsValid(t) {
    let { head: e } = t.selection.main;
    return !(this.from > 0 && e - this.from < 500 || this.to < t.doc.length && this.to - e < 500 || this.to - this.from > 1e4 * 3);
  }
  toEditorPos(t, e = this.to - this.from) {
    t = Math.min(t, e);
    let i = this.composing;
    return i && i.drifted ? i.editorBase + (t - i.contextBase) : t + this.from;
  }
  toContextPos(t) {
    let e = this.composing;
    return e && e.drifted ? e.contextBase + (t - e.editorBase) : t - this.from;
  }
  destroy() {
    for (let t in this.handlers)
      this.editContext.removeEventListener(t, this.handlers[t]);
  }
}
class C {
  /**
  The current editor state.
  */
  get state() {
    return this.viewState.state;
  }
  /**
  To be able to display large documents without consuming too much
  memory or overloading the browser, CodeMirror only draws the
  code that is visible (plus a margin around it) to the DOM. This
  property tells you the extent of the current drawn viewport, in
  document positions.
  */
  get viewport() {
    return this.viewState.viewport;
  }
  /**
  When there are, for example, large collapsed ranges in the
  viewport, its size can be a lot bigger than the actual visible
  content. Thus, if you are doing something like styling the
  content in the viewport, it is preferable to only do so for
  these ranges, which are the subset of the viewport that is
  actually drawn.
  */
  get visibleRanges() {
    return this.viewState.visibleRanges;
  }
  /**
  Returns false when the editor is entirely scrolled out of view
  or otherwise hidden.
  */
  get inView() {
    return this.viewState.inView;
  }
  /**
  Indicates whether the user is currently composing text via
  [IME](https://en.wikipedia.org/wiki/Input_method), and at least
  one change has been made in the current composition.
  */
  get composing() {
    return !!this.inputState && this.inputState.composing > 0;
  }
  /**
  Indicates whether the user is currently in composing state. Note
  that on some platforms, like Android, this will be the case a
  lot, since just putting the cursor on a word starts a
  composition there.
  */
  get compositionStarted() {
    return !!this.inputState && this.inputState.composing >= 0;
  }
  /**
  The document or shadow root that the view lives in.
  */
  get root() {
    return this._root;
  }
  /**
  @internal
  */
  get win() {
    return this.dom.ownerDocument.defaultView || window;
  }
  /**
  Construct a new view. You'll want to either provide a `parent`
  option, or put `view.dom` into your document after creating a
  view, so that the user can see the editor.
  */
  constructor(t = {}) {
    var e;
    this.plugins = [], this.pluginMap = /* @__PURE__ */ new Map(), this.editorAttrs = {}, this.contentAttrs = {}, this.bidiCache = [], this.destroyed = !1, this.updateState = 2, this.measureScheduled = -1, this.measureRequests = [], this.clearAnnouncement = -1, this.contentDOM = document.createElement("div"), this.scrollDOM = document.createElement("div"), this.scrollDOM.tabIndex = -1, this.scrollDOM.className = "cm-scroller", this.scrollDOM.appendChild(this.contentDOM), this.announceDOM = document.createElement("div"), this.announceDOM.className = "cm-announced", this.announceDOM.setAttribute("aria-live", "polite"), this.dom = document.createElement("div"), this.dom.appendChild(this.announceDOM), this.dom.appendChild(this.scrollDOM), t.parent && t.parent.appendChild(this.dom);
    let { dispatch: i } = t;
    this.dispatchTransactions = t.dispatchTransactions || i && ((s) => s.forEach((r) => i(r, this))) || ((s) => this.update(s)), this.dispatch = this.dispatch.bind(this), this._root = t.root || vr(t.parent) || document, this.viewState = new Ss(this, t.state || R.create(t)), t.scrollTo && t.scrollTo.is(ge) && (this.viewState.scrollTarget = t.scrollTo.value.clip(this.viewState.state)), this.plugins = this.state.facet(Ot).map((s) => new je(s));
    for (let s of this.plugins)
      s.update(this);
    this.observer = new Xo(this), this.inputState = new wo(this), this.inputState.ensureHandlers(this.plugins), this.docView = new hs(this), this.mountStyles(), this.updateAttrs(), this.updateState = 0, this.requestMeasure(), !((e = document.fonts) === null || e === void 0) && e.ready && document.fonts.ready.then(() => {
      this.viewState.mustMeasureContent = "refresh", this.requestMeasure();
    });
  }
  dispatch(...t) {
    let e = t.length == 1 && t[0] instanceof K ? t : t.length == 1 && Array.isArray(t[0]) ? t[0] : [this.state.update(...t)];
    this.dispatchTransactions(e, this);
  }
  /**
  Update the view for the given array of transactions. This will
  update the visible document and selection to match the state
  produced by the transactions, and notify view plugins of the
  change. You should usually call
  [`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead, which uses this
  as a primitive.
  */
  update(t) {
    if (this.updateState != 0)
      throw new Error("Calls to EditorView.update are not allowed while an update is in progress");
    let e = !1, i = !1, s, r = this.state;
    for (let u of t) {
      if (u.startState != r)
        throw new RangeError("Trying to update state with a transaction that doesn't start from the previous state.");
      r = u.state;
    }
    if (this.destroyed) {
      this.viewState.state = r;
      return;
    }
    let o = this.hasFocus, l = 0, h = null;
    t.some((u) => u.annotation(In)) ? (this.inputState.notifiedFocused = o, l = 1) : o != this.inputState.notifiedFocused && (this.inputState.notifiedFocused = o, h = Wn(r, o), h || (l = 1));
    let a = this.observer.delayedAndroidKey, f = null;
    if (a ? (this.observer.clearDelayedAndroidKey(), f = this.observer.readChange(), (f && !this.state.doc.eq(r.doc) || !this.state.selection.eq(r.selection)) && (f = null)) : this.observer.clear(), r.facet(R.phrases) != this.state.facet(R.phrases))
      return this.setState(r);
    s = De.create(this, r, t), s.flags |= l;
    let c = this.viewState.scrollTarget;
    try {
      this.updateState = 2;
      for (let u of t) {
        if (c && (c = c.map(u.changes)), u.scrollIntoView) {
          let { main: d } = u.state.selection, { x: g, y: p } = this.state.facet(C.cursorScrollMargin);
          c = new Rt(d.empty ? d : y.cursor(d.head, d.head > d.anchor ? -1 : 1), "nearest", "nearest", p, g);
        }
        for (let d of u.effects)
          d.is(ge) && (c = d.value.clip(this.state));
      }
      this.viewState.update(s, c), this.bidiCache = Pe.update(this.bidiCache, s.changes), s.empty || (this.updatePlugins(s), this.inputState.update(s)), e = this.docView.update(s), this.state.facet(qt) != this.styleModules && this.mountStyles(), i = this.updateAttrs(), this.showAnnouncements(t), this.docView.updateSelection(e, t.some((u) => u.isUserEvent("select.pointer")));
    } finally {
      this.updateState = 0;
    }
    if (s.startState.facet(xe) != s.state.facet(xe) && (this.viewState.mustMeasureContent = !0), (e || i || c || this.viewState.mustEnforceCursorAssoc || this.viewState.mustMeasureContent) && this.requestMeasure(), e && this.docViewUpdate(), !s.empty)
      for (let u of this.state.facet(bi))
        try {
          u(s);
        } catch (d) {
          lt(this.state, d, "update listener");
        }
    (h || f) && Promise.resolve().then(() => {
      h && this.state == h.startState && this.dispatch(h), f && !Tn(this, f) && a.force && Bt(this.contentDOM, a.key, a.keyCode);
    });
  }
  /**
  Reset the view to the given state. (This will cause the entire
  document to be redrawn and all view plugins to be reinitialized,
  so you should probably only use it when the new state isn't
  derived from the old state. Otherwise, use
  [`dispatch`](https://codemirror.net/6/docs/ref/#view.EditorView.dispatch) instead.)
  */
  setState(t) {
    if (this.updateState != 0)
      throw new Error("Calls to EditorView.setState are not allowed while an update is in progress");
    if (this.destroyed) {
      this.viewState.state = t;
      return;
    }
    this.updateState = 2;
    let e = this.hasFocus;
    try {
      for (let i of this.plugins)
        i.destroy(this);
      this.viewState = new Ss(this, t), this.plugins = t.facet(Ot).map((i) => new je(i)), this.pluginMap.clear();
      for (let i of this.plugins)
        i.update(this);
      this.docView.destroy(), this.docView = new hs(this), this.inputState.ensureHandlers(this.plugins), this.mountStyles(), this.updateAttrs(), this.bidiCache = [];
    } finally {
      this.updateState = 0;
    }
    e && this.focus(), this.requestMeasure();
  }
  updatePlugins(t) {
    let e = t.startState.facet(Ot), i = t.state.facet(Ot);
    if (e != i) {
      let s = [];
      for (let r of i) {
        let o = e.indexOf(r);
        if (o < 0)
          s.push(new je(r));
        else {
          let l = this.plugins[o];
          l.mustUpdate = t, s.push(l);
        }
      }
      for (let r of this.plugins)
        r.mustUpdate != t && r.destroy(this);
      this.plugins = s, this.pluginMap.clear();
    } else
      for (let s of this.plugins)
        s.mustUpdate = t;
    for (let s = 0; s < this.plugins.length; s++)
      this.plugins[s].update(this);
    e != i && this.inputState.ensureHandlers(this.plugins);
  }
  docViewUpdate() {
    for (let t of this.plugins) {
      let e = t.value;
      if (e && e.docViewUpdate)
        try {
          e.docViewUpdate(this);
        } catch (i) {
          lt(this.state, i, "doc view update listener");
        }
    }
  }
  /**
  @internal
  */
  measure(t = !0) {
    if (this.destroyed)
      return;
    if (this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.observer.delayedAndroidKey) {
      this.measureScheduled = -1, this.requestMeasure();
      return;
    }
    this.measureScheduled = 0, t && this.observer.forceFlush();
    let e = null, i = this.viewState.scrollParent, s = this.viewState.getScrollOffset(), { scrollAnchorPos: r, scrollAnchorHeight: o, scaleY: l } = this.viewState;
    Math.abs(s - this.viewState.scrollOffset) > 1 && (o = -1), this.viewState.scrollAnchorHeight = -1;
    try {
      for (let h = 0; ; h++) {
        if (o < 0) {
          if (tn(i || this.win))
            r = -1, o = this.viewState.heightMap.height / this.viewState.scaleY;
          else {
            let g = this.viewState.scrollAnchorAt(s);
            r = g.from, o = g.top;
          }
          l = this.viewState.scaleY;
        }
        this.updateState = 1;
        let a = this.viewState.measure();
        if (!a && !this.measureRequests.length && this.viewState.scrollTarget == null)
          break;
        if (h > 5) {
          console.warn(this.measureRequests.length ? "Measure loop restarted more than 5 times" : "Viewport failed to stabilize");
          break;
        }
        let f = [];
        a & 4 || ([this.measureRequests, f] = [f, this.measureRequests]);
        let c = f.map((g) => {
          try {
            return g.read(this);
          } catch (p) {
            return lt(this.state, p), As;
          }
        }), u = De.create(this, this.state, []), d = !1;
        u.flags |= a, e ? e.flags |= a : e = u, this.updateState = 2, u.empty || (this.updatePlugins(u), this.inputState.update(u), this.updateAttrs(), d = this.docView.update(u), d && this.docViewUpdate());
        for (let g = 0; g < f.length; g++)
          if (c[g] != As)
            try {
              let p = f[g];
              p.write && p.write(c[g], this);
            } catch (p) {
              lt(this.state, p);
            }
        if (d && this.docView.updateSelection(!0), !u.viewportChanged && this.measureRequests.length == 0) {
          if (this.viewState.editorHeight)
            if (this.viewState.scrollTarget) {
              this.docView.scrollIntoView(this.viewState.scrollTarget), this.viewState.scrollTarget = null, o = -1;
              continue;
            } else {
              let p = (r < 0 ? this.viewState.heightMap.height : this.viewState.lineBlockAt(r).top) / this.viewState.scaleY - o / l;
              if ((p > 1 || p < -1) && !(b.ios && this.inputState.lastIOSMomentumScroll > Date.now() - 100) && (i == this.scrollDOM || this.hasFocus || Math.max(this.inputState.lastWheelEvent, this.inputState.lastTouchTime) > Date.now() - 100)) {
                s = s + p, i ? r < 0 ? i.scrollTop = i.scrollHeight : i.scrollTop += p : this.win.scrollBy(0, p), o = -1;
                continue;
              }
            }
          break;
        }
      }
    } finally {
      this.updateState = 0, this.measureScheduled = -1;
    }
    if (e && !e.empty)
      for (let h of this.state.facet(bi))
        h(e);
  }
  /**
  Get the CSS classes for the currently active editor themes.
  */
  get themeClasses() {
    return Mi + " " + (this.state.facet(Ai) ? Vn : Fn) + " " + this.state.facet(xe);
  }
  updateAttrs() {
    let t = Ms(this, yn, {
      class: "cm-editor" + (this.hasFocus ? " cm-focused " : " ") + this.themeClasses
    }), e = {
      spellcheck: "false",
      autocorrect: "off",
      autocapitalize: "off",
      writingsuggestions: "false",
      translate: "no",
      contenteditable: this.state.facet(rt) ? "true" : "false",
      class: "cm-content",
      style: `${b.tabSize}: ${this.state.tabSize}`,
      role: "textbox",
      "aria-multiline": "true"
    };
    this.state.readOnly && (e["aria-readonly"] = "true"), Ms(this, Hi, e);
    let i = this.observer.ignore(() => {
      let s = is(this.contentDOM, this.contentAttrs, e), r = is(this.dom, this.editorAttrs, t);
      return s || r;
    });
    return this.editorAttrs = t, this.contentAttrs = e, i;
  }
  showAnnouncements(t) {
    let e = !0;
    for (let i of t)
      for (let s of i.effects)
        if (s.is(C.announce)) {
          e && (this.announceDOM.textContent = "", this.win.clearTimeout(this.clearAnnouncement), this.clearAnnouncement = this.win.setTimeout(() => {
            this.announceDOM.textContent = " ";
          }, 200), e = !1);
          let r = this.announceDOM.appendChild(document.createElement("div"));
          r.textContent = s.value;
        }
  }
  mountStyles() {
    this.styleModules = this.state.facet(qt);
    let t = this.state.facet(C.cspNonce);
    Lt.mount(this.root, this.styleModules.concat(Uo).reverse(), t ? { nonce: t } : void 0);
  }
  readMeasured() {
    if (this.updateState == 2)
      throw new Error("Reading the editor layout isn't allowed during an update");
    this.updateState == 0 && this.measureScheduled > -1 && this.measure(!1);
  }
  /**
  Schedule a layout measurement, optionally providing callbacks to
  do custom DOM measuring followed by a DOM write phase. Using
  this is preferable to reading DOM layout directly from, for
  example, an event handler, because it'll make sure measuring and
  drawing done by other components is synchronized, avoiding
  unnecessary DOM layout computations.
  */
  requestMeasure(t) {
    if (this.measureScheduled < 0 && (this.measureScheduled = this.win.requestAnimationFrame(() => this.measure())), t) {
      if (this.measureRequests.indexOf(t) > -1)
        return;
      if (t.key != null) {
        for (let e = 0; e < this.measureRequests.length; e++)
          if (this.measureRequests[e].key === t.key) {
            this.measureRequests[e] = t;
            return;
          }
      }
      this.measureRequests.push(t);
    }
  }
  /**
  Get the value of a specific plugin, if present. Note that
  plugins that crash can be dropped from a view, so even when you
  know you registered a given plugin, it is recommended to check
  the return value of this method.
  */
  plugin(t) {
    let e = this.pluginMap.get(t);
    return (e === void 0 || e && e.plugin != t) && this.pluginMap.set(t, e = this.plugins.find((i) => i.plugin == t) || null), e && e.update(this).value;
  }
  /**
  The top position of the document, in screen coordinates. This
  may be negative when the editor is scrolled down. Points
  directly to the top of the first line, not above the padding.
  */
  get documentTop() {
    return this.contentDOM.getBoundingClientRect().top + this.viewState.paddingTop;
  }
  /**
  Reports the padding above and below the document.
  */
  get documentPadding() {
    return { top: this.viewState.paddingTop, bottom: this.viewState.paddingBottom };
  }
  /**
  If the editor is transformed with CSS, this provides the scale
  along the X axis. Otherwise, it will just be 1. Note that
  transforms other than translation and scaling are not supported.
  */
  get scaleX() {
    return this.viewState.scaleX;
  }
  /**
  Provide the CSS transformed scale along the Y axis.
  */
  get scaleY() {
    return this.viewState.scaleY;
  }
  /**
  Find the text line or block widget at the given vertical
  position (which is interpreted as relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop)).
  */
  elementAtHeight(t) {
    return this.readMeasured(), this.viewState.elementAtHeight(t);
  }
  /**
  Find the line block (see
  [`lineBlockAt`](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt)) at the given
  height, again interpreted relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop).
  */
  lineBlockAtHeight(t) {
    return this.readMeasured(), this.viewState.lineBlockAtHeight(t);
  }
  /**
  Get the extent and vertical position of all [line
  blocks](https://codemirror.net/6/docs/ref/#view.EditorView.lineBlockAt) in the viewport. Positions
  are relative to the [top of the
  document](https://codemirror.net/6/docs/ref/#view.EditorView.documentTop);
  */
  get viewportLineBlocks() {
    return this.viewState.viewportLines;
  }
  /**
  Find the line block around the given document position. A line
  block is a range delimited on both sides by either a
  non-[hidden](https://codemirror.net/6/docs/ref/#view.Decoration^replace) line break, or the
  start/end of the document. It will usually just hold a line of
  text, but may be broken into multiple textblocks by block
  widgets.
  */
  lineBlockAt(t) {
    return this.viewState.lineBlockAt(t);
  }
  /**
  The editor's total content height.
  */
  get contentHeight() {
    return this.viewState.contentHeight;
  }
  /**
  Move a cursor position by [grapheme
  cluster](https://codemirror.net/6/docs/ref/#state.findClusterBreak). `forward` determines whether
  the motion is away from the line start, or towards it. In
  bidirectional text, the line is traversed in visual order, using
  the editor's [text direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection).
  When the start position was the last one on the line, the
  returned position will be across the line break. If there is no
  further line, the original position is returned.
  
  By default, this method moves over a single cluster. The
  optional `by` argument can be used to move across more. It will
  be called with the first cluster as argument, and should return
  a predicate that determines, for each subsequent cluster,
  whether it should also be moved over.
  */
  moveByChar(t, e, i) {
    return Xe(this, t, as(this, t, e, i));
  }
  /**
  Move a cursor position across the next group of either
  [letters](https://codemirror.net/6/docs/ref/#state.EditorState.charCategorizer) or non-letter
  non-whitespace characters.
  */
  moveByGroup(t, e) {
    return Xe(this, t, as(this, t, e, (i) => oo(this, t.head, i)));
  }
  /**
  **\[DEPRECATED]** Get the cursor position visually at the start
  or end of a line.
  */
  visualLineSide(t, e) {
    return e ? y.cursor(t.to, 1) : y.cursor(t.from, -1);
  }
  /**
  Move to the next line boundary in the given direction. If
  `includeWrap` is true, line wrapping is on, and there is a
  further wrap point on the current line, the wrap point will be
  returned. Otherwise this function will return the start or end
  of the line.
  */
  moveToLineBoundary(t, e, i = !0) {
    return ro(this, t, e, i);
  }
  /**
  Move a cursor position vertically. When `distance` isn't given,
  it defaults to moving to the next line (including wrapped
  lines). Otherwise, `distance` should provide a positive distance
  in pixels.
  
  When `start` has a
  [`goalColumn`](https://codemirror.net/6/docs/ref/#state.SelectionRange.goalColumn), the vertical
  motion will use that as a target horizontal position. Otherwise,
  the cursor's own horizontal position is used. The returned
  cursor will have its goal column set to whichever column was
  used.
  */
  moveVertically(t, e, i) {
    return Xe(this, t, lo(this, t, e, i));
  }
  /**
  Find the DOM parent node and offset (child offset if `node` is
  an element, character offset when it is a text node) at the
  given document position.
  
  Note that for positions that aren't currently in
  `visibleRanges`, the resulting DOM position isn't necessarily
  meaningful (it may just point before or after a placeholder
  element).
  */
  domAtPos(t, e = 1) {
    return this.docView.domAtPos(t, e);
  }
  /**
  Find the document position at the given DOM node. Can be useful
  for associating positions with DOM events. Will raise an error
  when `node` isn't part of the editor content.
  */
  posAtDOM(t, e = 0) {
    return this.docView.posFromDOM(t, e);
  }
  posAtCoords(t, e = !0) {
    this.readMeasured();
    let i = Si(this, t, e);
    return i && i.pos;
  }
  posAndSideAtCoords(t, e = !0) {
    return this.readMeasured(), Si(this, t, e);
  }
  /**
  Get the screen coordinates at the given document position.
  `side` determines whether the coordinates are based on the
  element before (-1) or after (1) the position (if no element is
  available on the given side, the method will transparently use
  another strategy to get reasonable coordinates).
  */
  coordsAtPos(t, e = 1) {
    this.readMeasured();
    let i = this.state.doc.lineAt(t), s = this.bidiSpans(i), r = s[nt.find(s, t - i.from, -1, e)];
    return i.length && (t == i.from && e < 0 || t == i.to && e > 0) && r.dir != this.textDirectionAt(i.from) && (t == i.to ? (t = i.from + r.from, e = 1) : (t = i.from + r.to, e = -1)), this.docView.coordsAt(t, e, r.dir == N.RTL);
  }
  /**
  Return the rectangle around a given character. If `pos` does not
  point in front of a character that is in the viewport and
  rendered (i.e. not replaced, not a line break), this will return
  null. For space characters that are a line wrap point, this will
  return the position before the line break.
  */
  coordsForChar(t) {
    return this.readMeasured(), this.docView.coordsForChar(t);
  }
  /**
  The default width of a character in the editor. May not
  accurately reflect the width of all characters (given variable
  width fonts or styling of invididual ranges).
  */
  get defaultCharacterWidth() {
    return this.viewState.heightOracle.charWidth;
  }
  /**
  The default height of a line in the editor. May not be accurate
  for all lines.
  */
  get defaultLineHeight() {
    return this.viewState.heightOracle.lineHeight;
  }
  /**
  The text direction
  ([`direction`](https://developer.mozilla.org/en-US/docs/Web/CSS/direction)
  CSS property) of the editor's content element.
  */
  get textDirection() {
    return this.viewState.defaultTextDirection;
  }
  /**
  Find the text direction of the block at the given position, as
  assigned by CSS. If
  [`perLineTextDirection`](https://codemirror.net/6/docs/ref/#view.EditorView^perLineTextDirection)
  isn't enabled, or the given position is outside of the viewport,
  this will always return the same as
  [`textDirection`](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection). Note that
  this may trigger a DOM layout.
  */
  textDirectionAt(t) {
    return !this.state.facet(pn) || t < this.viewport.from || t > this.viewport.to ? this.textDirection : (this.readMeasured(), this.docView.textDirectionAt(t));
  }
  /**
  Whether this editor [wraps lines](https://codemirror.net/6/docs/ref/#view.EditorView.lineWrapping)
  (as determined by the
  [`white-space`](https://developer.mozilla.org/en-US/docs/Web/CSS/white-space)
  CSS property of its content element).
  */
  get lineWrapping() {
    return this.viewState.heightOracle.lineWrapping;
  }
  /**
  Returns the bidirectional text structure of the given line
  (which should be in the current document) as an array of span
  objects. The order of these spans matches the [text
  direction](https://codemirror.net/6/docs/ref/#view.EditorView.textDirection)—if that is
  left-to-right, the leftmost spans come first, otherwise the
  rightmost spans come first.
  */
  bidiSpans(t) {
    if (t.length > Zo)
      return ln(t.length);
    let e = this.textDirectionAt(t.from), i;
    for (let r of this.bidiCache)
      if (r.from == t.from && r.dir == e && (r.fresh || on(r.isolates, i = rs(this, t))))
        return r.order;
    i || (i = rs(this, t));
    let s = Br(t.text, e, i);
    return this.bidiCache.push(new Pe(t.from, t.to, e, i, !0, s)), s;
  }
  /**
  Check whether the editor has focus.
  */
  get hasFocus() {
    var t;
    return (this.dom.ownerDocument.hasFocus() || b.safari && ((t = this.inputState) === null || t === void 0 ? void 0 : t.lastContextMenu) > Date.now() - 3e4) && this.root.activeElement == this.contentDOM;
  }
  /**
  Put focus on the editor.
  */
  focus() {
    this.observer.ignore(() => {
      _s(this.contentDOM), this.docView.updateSelection();
    });
  }
  /**
  Update the [root](https://codemirror.net/6/docs/ref/##view.EditorViewConfig.root) in which the editor lives. This is only
  necessary when moving the editor's existing DOM to a new window or shadow root.
  */
  setRoot(t) {
    this._root != t && (this._root = t, this.observer.setWindow((t.nodeType == 9 ? t : t.ownerDocument).defaultView || window), this.mountStyles());
  }
  /**
  Clean up this editor view, removing its element from the
  document, unregistering event handlers, and notifying
  plugins. The view instance can no longer be used after
  calling this.
  */
  destroy() {
    this.root.activeElement == this.contentDOM && this.contentDOM.blur();
    for (let t of this.plugins)
      t.destroy(this);
    this.plugins = [], this.inputState.destroy(), this.docView.destroy(), this.dom.remove(), this.observer.destroy(), this.win.clearTimeout(this.clearAnnouncement), this.measureScheduled > -1 && this.win.cancelAnimationFrame(this.measureScheduled), this.destroyed = !0;
  }
  /**
  Returns an effect that can be
  [added](https://codemirror.net/6/docs/ref/#state.TransactionSpec.effects) to a transaction to
  cause it to scroll the given position or range into view.
  */
  static scrollIntoView(t, e = {}) {
    var i, s, r, o;
    return ge.of(new Rt(typeof t == "number" ? y.cursor(t) : t, (i = e.y) !== null && i !== void 0 ? i : "nearest", (s = e.x) !== null && s !== void 0 ? s : "nearest", (r = e.yMargin) !== null && r !== void 0 ? r : 5, (o = e.xMargin) !== null && o !== void 0 ? o : 5));
  }
  /**
  Return an effect that resets the editor to its current (at the
  time this method was called) scroll position. Note that this
  only affects the editor's own scrollable element, not parents.
  See also
  [`EditorViewConfig.scrollTo`](https://codemirror.net/6/docs/ref/#view.EditorViewConfig.scrollTo).
  
  The effect should be used with a document identical to the one
  it was created for. Failing to do so is not an error, but may
  not scroll to the expected position. You can
  [map](https://codemirror.net/6/docs/ref/#state.StateEffect.map) the effect to account for changes.
  */
  scrollSnapshot() {
    let { scrollTop: t, scrollLeft: e } = this.scrollDOM, i = this.viewState.scrollAnchorAt(t);
    return ge.of(new Rt(y.cursor(i.from), "start", "start", i.top - t, e, !0));
  }
  /**
  Enable or disable tab-focus mode, which disables key bindings
  for Tab and Shift-Tab, letting the browser's default
  focus-changing behavior go through instead. This is useful to
  prevent trapping keyboard users in your editor.
  
  Without argument, this toggles the mode. With a boolean, it
  enables (true) or disables it (false). Given a number, it
  temporarily enables the mode until that number of milliseconds
  have passed or another non-Tab key is pressed.
  */
  setTabFocusMode(t) {
    t == null ? this.inputState.tabFocusMode = this.inputState.tabFocusMode < 0 ? 0 : -1 : typeof t == "boolean" ? this.inputState.tabFocusMode = t ? 0 : -1 : this.inputState.tabFocusMode != 0 && (this.inputState.tabFocusMode = Date.now() + t);
  }
  /**
  Returns an extension that can be used to add DOM event handlers.
  The value should be an object mapping event names to handler
  functions. For any given event, such functions are ordered by
  extension precedence, and the first handler to return true will
  be assumed to have handled that event, and no other handlers or
  built-in behavior will be activated for it. These are registered
  on the [content element](https://codemirror.net/6/docs/ref/#view.EditorView.contentDOM), except
  for `scroll` handlers, which will be called any time the
  editor's [scroll element](https://codemirror.net/6/docs/ref/#view.EditorView.scrollDOM) or one of
  its parent nodes is scrolled.
  */
  static domEventHandlers(t) {
    return mt.define(() => ({}), { eventHandlers: t });
  }
  /**
  Create an extension that registers DOM event observers. Contrary
  to event [handlers](https://codemirror.net/6/docs/ref/#view.EditorView^domEventHandlers),
  observers can't be prevented from running by a higher-precedence
  handler returning true. They also don't prevent other handlers
  and observers from running when they return true, and should not
  call `preventDefault`.
  */
  static domEventObservers(t) {
    return mt.define(() => ({}), { eventObservers: t });
  }
  /**
  Create a theme extension. The first argument can be a
  [`style-mod`](https://code.haverbeke.berlin/marijn/style-mod#documentation)
  style spec providing the styles for the theme. These will be
  prefixed with a generated class for the style.
  
  Because the selectors will be prefixed with a scope class, rule
  that directly match the editor's [wrapper
  element](https://codemirror.net/6/docs/ref/#view.EditorView.dom)—to which the scope class will be
  added—need to be explicitly differentiated by adding an `&` to
  the selector for that element—for example
  `&.cm-focused`.
  
  When `dark` is set to true, the theme will be marked as dark,
  which will cause the `&dark` rules from [base
  themes](https://codemirror.net/6/docs/ref/#view.EditorView^baseTheme) to be used (as opposed to
  `&light` when a light theme is active).
  */
  static theme(t, e) {
    let i = Lt.newName(), s = [xe.of(i), qt.of(Oi(`.${i}`, t))];
    return e && e.dark && s.push(Ai.of(!0)), s;
  }
  /**
  Create an extension that adds styles to the base theme. Like
  with [`theme`](https://codemirror.net/6/docs/ref/#view.EditorView^theme), use `&` to indicate the
  place of the editor wrapper element when directly targeting
  that. You can also use `&dark` or `&light` instead to only
  target editors with a dark or light theme.
  */
  static baseTheme(t) {
    return Ws.lowest(qt.of(Oi("." + Mi, t, zn)));
  }
  /**
  Retrieve an editor view instance from the view's DOM
  representation.
  */
  static findFromDOM(t) {
    var e;
    let i = t.querySelector(".cm-content"), s = i && E.get(i) || E.get(t);
    return ((e = s == null ? void 0 : s.root) === null || e === void 0 ? void 0 : e.view) || null;
  }
}
C.styleModule = qt;
C.inputHandler = dn;
C.clipboardInputFilter = Wi;
C.clipboardOutputFilter = Ni;
C.scrollHandler = mn;
C.focusChangeEffect = gn;
C.perLineTextDirection = pn;
C.exceptionSink = un;
C.updateListener = bi;
C.editable = rt;
C.mouseSelectionStyle = cn;
C.dragMovesSelection = fn;
C.clickAddsSelectionRange = an;
C.decorations = Ne;
C.blockWrappers = bn;
C.outerDecorations = Fi;
C.atomicRanges = fe;
C.bidiIsolatedRanges = xn;
C.cursorScrollMargin = /* @__PURE__ */ v.define({
  combine: (n) => {
    let t = 5, e = 5;
    for (let i of n)
      typeof i == "number" ? t = e = i : { x: t, y: e } = i;
    return { x: t, y: e };
  }
});
C.scrollMargins = vn;
C.darkTheme = Ai;
C.cspNonce = /* @__PURE__ */ v.define({ combine: (n) => n.length ? n[0] : "" });
C.contentAttributes = Hi;
C.editorAttributes = yn;
C.lineWrapping = /* @__PURE__ */ C.contentAttributes.of({ class: "cm-lineWrapping" });
C.announce = /* @__PURE__ */ I.define();
const Zo = 4096, As = {};
class Pe {
  constructor(t, e, i, s, r, o) {
    this.from = t, this.to = e, this.dir = i, this.isolates = s, this.fresh = r, this.order = o;
  }
  static update(t, e) {
    if (e.empty && !t.some((r) => r.fresh))
      return t;
    let i = [], s = t.length ? t[t.length - 1].dir : N.LTR;
    for (let r = Math.max(0, t.length - 10); r < t.length; r++) {
      let o = t[r];
      o.dir == s && !e.touchesRange(o.from, o.to) && i.push(new Pe(e.mapPos(o.from, 1), e.mapPos(o.to, -1), o.dir, o.isolates, !1, o.order));
    }
    return i;
  }
}
function Ms(n, t, e) {
  for (let i = n.state.facet(t), s = i.length - 1; s >= 0; s--) {
    let r = i[s], o = typeof r == "function" ? r(n) : r;
    o && Li(o, e);
  }
  return e;
}
const _o = b.mac ? "mac" : b.windows ? "win" : b.linux ? "linux" : "key";
function tl(n, t) {
  const e = n.split(/-(?!$)/);
  let i = e[e.length - 1];
  i == "Space" && (i = " ");
  let s, r, o, l;
  for (let h = 0; h < e.length - 1; ++h) {
    const a = e[h];
    if (/^(cmd|meta|m)$/i.test(a))
      l = !0;
    else if (/^a(lt)?$/i.test(a))
      s = !0;
    else if (/^(c|ctrl|control)$/i.test(a))
      r = !0;
    else if (/^s(hift)?$/i.test(a))
      o = !0;
    else if (/^mod$/i.test(a))
      t == "mac" ? l = !0 : r = !0;
    else
      throw new Error("Unrecognized modifier name: " + a);
  }
  return s && (i = "Alt-" + i), r && (i = "Ctrl-" + i), l && (i = "Meta-" + i), o && (i = "Shift-" + i), i;
}
function Se(n, t, e) {
  return t.altKey && (n = "Alt-" + n), t.ctrlKey && (n = "Ctrl-" + n), t.metaKey && (n = "Meta-" + n), e !== !1 && t.shiftKey && (n = "Shift-" + n), n;
}
const el = /* @__PURE__ */ Ws.default(/* @__PURE__ */ C.domEventHandlers({
  keydown(n, t) {
    return ol(sl(t.state), n, t, "editor");
  }
})), il = /* @__PURE__ */ v.define({ enables: el }), Os = /* @__PURE__ */ new WeakMap();
function sl(n) {
  let t = n.facet(il), e = Os.get(t);
  return e || Os.set(t, e = rl(t.reduce((i, s) => i.concat(s), []))), e;
}
let ut = null;
const nl = 4e3;
function rl(n, t = _o) {
  let e = /* @__PURE__ */ Object.create(null), i = /* @__PURE__ */ Object.create(null), s = (o, l) => {
    let h = i[o];
    if (h == null)
      i[o] = l;
    else if (h != l)
      throw new Error("Key binding " + o + " is used both as a regular binding and as a multi-stroke prefix");
  }, r = (o, l, h, a, f) => {
    var c, u;
    let d = e[o] || (e[o] = /* @__PURE__ */ Object.create(null)), g = l.split(/ (?!$)/).map((w) => tl(w, t));
    for (let w = 1; w < g.length; w++) {
      let S = g.slice(0, w).join(" ");
      s(S, !0), d[S] || (d[S] = {
        preventDefault: !0,
        stopPropagation: !1,
        run: [(x) => {
          let M = ut = { view: x, prefix: S, scope: o };
          return setTimeout(() => {
            ut == M && (ut = null);
          }, nl), !0;
        }]
      });
    }
    let p = g.join(" ");
    s(p, !1);
    let m = d[p] || (d[p] = {
      preventDefault: !1,
      stopPropagation: !1,
      run: ((u = (c = d._any) === null || c === void 0 ? void 0 : c.run) === null || u === void 0 ? void 0 : u.slice()) || []
    });
    h && m.run.push(h), a && (m.preventDefault = !0), f && (m.stopPropagation = !0);
  };
  for (let o of n) {
    let l = o.scope ? o.scope.split(" ") : ["editor"];
    if (o.any)
      for (let a of l) {
        let f = e[a] || (e[a] = /* @__PURE__ */ Object.create(null));
        f._any || (f._any = { preventDefault: !1, stopPropagation: !1, run: [] });
        let { any: c } = o;
        for (let u in f)
          f[u].run.push((d) => c(d, Ti));
      }
    let h = o[t] || o.key;
    if (h)
      for (let a of l)
        r(a, h, o.run, o.preventDefault, o.stopPropagation), o.shift && r(a, "Shift-" + h, o.shift, o.preventDefault, o.stopPropagation);
  }
  return e;
}
let Ti = null;
function ol(n, t, e, i) {
  Ti = t;
  let s = pr(t), r = Qn(s, 0), o = Zn(r) == s.length && s != " ", l = "", h = !1, a = !1, f = !1;
  ut && ut.view == e && ut.scope == i && (l = ut.prefix + " ", Rn.indexOf(t.keyCode) < 0 && (a = !0, ut = null));
  let c = /* @__PURE__ */ new Set(), u = (m) => {
    if (m) {
      for (let w of m.run)
        if (!c.has(w) && (c.add(w), w(e)))
          return m.stopPropagation && (f = !0), !0;
      m.preventDefault && (m.stopPropagation && (f = !0), a = !0);
    }
    return !1;
  }, d = n[i], g, p;
  return d && (u(d[l + Se(s, t, !o)]) ? h = !0 : o && (t.altKey || t.metaKey || t.ctrlKey) && // Ctrl-Alt may be used for AltGr on Windows
  !(b.windows && t.ctrlKey && t.altKey) && // Alt-combinations on macOS tend to be typed characters
  !(b.mac && t.altKey && !(t.ctrlKey || t.metaKey)) && (g = gt[t.keyCode]) && g != s ? (u(d[l + Se(g, t, !0)]) || t.shiftKey && (p = ie[t.keyCode]) != s && p != g && u(d[l + Se(p, t, !1)])) && (h = !0) : o && t.shiftKey && u(d[l + Se(s, t, !0)]) && (h = !0), !h && u(d._any) && (h = !0)), a && (h = !0), h && f && t.stopPropagation(), Ti = null, h;
}
const Kn = /* @__PURE__ */ I.define({
  map(n, t) {
    return n == null ? null : t.mapPos(n);
  }
}), jt = /* @__PURE__ */ Ct.define({
  create() {
    return null;
  },
  update(n, t) {
    return n != null && (n = t.changes.mapPos(n)), t.effects.reduce((e, i) => i.is(Kn) ? i.value : e, n);
  }
}), ll = /* @__PURE__ */ mt.fromClass(class {
  constructor(n) {
    this.view = n, this.cursor = null, this.measureReq = { read: this.readPos.bind(this), write: this.drawCursor.bind(this) };
  }
  update(n) {
    var t;
    let e = n.state.field(jt);
    e == null ? this.cursor != null && ((t = this.cursor) === null || t === void 0 || t.remove(), this.cursor = null) : (this.cursor || (this.cursor = this.view.scrollDOM.appendChild(document.createElement("div")), this.cursor.className = "cm-dropCursor"), (n.startState.field(jt) != e || n.docChanged || n.geometryChanged) && this.view.requestMeasure(this.measureReq));
  }
  readPos() {
    let { view: n } = this, t = n.state.field(jt), e = t != null && n.coordsAtPos(t);
    if (!e)
      return null;
    let i = n.scrollDOM.getBoundingClientRect();
    return {
      left: e.left - i.left + n.scrollDOM.scrollLeft * n.scaleX,
      top: e.top - i.top + n.scrollDOM.scrollTop * n.scaleY,
      height: e.bottom - e.top
    };
  }
  drawCursor(n) {
    if (this.cursor) {
      let { scaleX: t, scaleY: e } = this.view;
      n ? (this.cursor.style.left = n.left / t + "px", this.cursor.style.top = n.top / e + "px", this.cursor.style.height = n.height / e + "px") : this.cursor.style.left = "-100000px";
    }
  }
  destroy() {
    this.cursor && this.cursor.remove();
  }
  setDropPos(n) {
    this.view.state.field(jt) != n && this.view.dispatch({ effects: Kn.of(n) });
  }
}, {
  eventObservers: {
    dragover(n) {
      this.setDropPos(this.view.posAtCoords({ x: n.clientX, y: n.clientY }));
    },
    dragleave(n) {
      (n.target == this.view.contentDOM || !this.view.contentDOM.contains(n.relatedTarget)) && this.setDropPos(null);
    },
    dragend() {
      this.setDropPos(null);
    },
    drop() {
      this.setDropPos(null);
    }
  }
});
function ul() {
  return [jt, ll];
}
function dl() {
  return al;
}
const hl = /* @__PURE__ */ P.line({ class: "cm-activeLine" }), al = /* @__PURE__ */ mt.fromClass(class {
  constructor(n) {
    this.decorations = this.getDeco(n);
  }
  update(n) {
    (n.docChanged || n.selectionSet) && (this.decorations = this.getDeco(n.view));
  }
  getDeco(n) {
    let t = -1, e = [];
    for (let i of n.state.selection.ranges) {
      let s = n.lineBlockAt(i.head);
      s.from > t && (e.push(hl.range(s.from)), t = s.from);
    }
    return P.set(e);
  }
}, {
  decorations: (n) => n.decorations
});
class fl extends le {
  constructor(t) {
    super(), this.content = t;
  }
  toDOM(t) {
    let e = document.createElement("span");
    return e.className = "cm-placeholder", e.style.pointerEvents = "none", e.appendChild(typeof this.content == "string" ? document.createTextNode(this.content) : typeof this.content == "function" ? this.content(t) : this.content.cloneNode(!0)), e.setAttribute("aria-hidden", "true"), e;
  }
  coordsAt(t) {
    let e = t.firstChild ? Jt(t.firstChild) : [];
    if (!e.length)
      return null;
    let i = window.getComputedStyle(t.parentNode), s = re(e[0], i.direction != "rtl"), r = parseInt(i.lineHeight);
    return s.bottom - s.top > r * 1.5 ? { left: s.left, right: s.right, top: s.top, bottom: s.top + r } : s;
  }
  ignoreEvent() {
    return !1;
  }
}
function gl(n) {
  let t = mt.fromClass(class {
    constructor(e) {
      this.view = e, this.placeholder = n ? P.set([P.widget({ widget: new fl(n), side: 1 }).range(0)]) : P.none;
    }
    get decorations() {
      return this.view.state.doc.length ? P.none : this.placeholder;
    }
  }, { decorations: (e) => e.decorations });
  return typeof n == "string" ? [
    t,
    C.contentAttributes.of({ "aria-placeholder": n })
  ] : t;
}
class Ft extends St {
  /**
  @internal
  */
  compare(t) {
    return this == t || this.constructor == t.constructor && this.eq(t);
  }
  /**
  Compare this marker to another marker of the same type.
  */
  eq(t) {
    return !1;
  }
  /**
  Called if the marker has a `toDOM` method and its representation
  was removed from a gutter.
  */
  destroy(t) {
  }
}
Ft.prototype.elementClass = "";
Ft.prototype.toDOM = void 0;
Ft.prototype.mapMode = G.TrackBefore;
Ft.prototype.startSide = Ft.prototype.endSide = -1;
Ft.prototype.point = !0;
export {
  Ie as C,
  P as D,
  C as E,
  I as S,
  mt as V,
  le as W,
  Ct as a,
  y as b,
  R as c,
  ul as d,
  dl as h,
  il as k,
  gl as p
};
