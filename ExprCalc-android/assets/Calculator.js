!(function (t) {
  "use strict";
  function e(e, n, r) {
    const o = (function () {
      try {
        const e = (void 0 !== t && t.vm) || null;
        if (e && "function" == typeof e.getLocale) {
          const t = String(e.getLocale() || "");
          if (t) {
            return t;
          }
        }
      } catch (t) {}
      try {
        if ("undefined" != typeof navigator && navigator.language) {
          return String(navigator.language);
        }
      } catch (t) {}
      return "";
    })();
    return o
      ? ((t) => {
          const e = String(null == t ? "" : t).toLowerCase();
          return (
            "zh" === e ||
            "zh-cn" === e ||
            "zh-tw" === e ||
            0 === e.indexOf("zh-") ||
            0 === e.indexOf("zh_")
          );
        })(o)
        ? e
        : n
      : r || e + "（" + n + "）";
  }
  const n = " ∈ ℝ",
    r = ["∨", "∪", ";"],
    o = ["∧", "∩"];
  function s(t) {
    return "number" != typeof t
      ? String(t)
      : Number.isNaN(t)
        ? "NaN"
        : t === 1 / 0
          ? "∞"
          : t === -1 / 0
            ? "-∞"
            : String(pt(t));
  }
  const i = {
      "<=": "≤",
      ">=": "≥",
      "!=": "≠",
    },
    u = (t) => i[t] || t;
  function l(t) {
    let e = "",
      n = null;
    for (const r of t) {
      let t, o;
      "num" === r.t
        ? ((t = null != r.s ? r.s : s(r.v)), (o = "num"))
        : "id" === r.t
          ? ((t = r.v), (o = "id"))
          : "?" === r.t
            ? ((t = "?"), (o = "id"))
            : "u-" === r.t
              ? ((t = "-"), (o = "un"))
              : "(" === r.t
                ? ((t = "("), (o = "open"))
                : ")" === r.t
                  ? ((t = ")"), (o = "close"))
                  : "," === r.t
                    ? ((t = ","), (o = "comma"))
                    : ((t = r.t), (o = "op"));
      let i = !1;
      ("op" === o
        ? (i = !0)
        : "num" === o || "id" === o
          ? (i =
              "num" === n ||
              "id" === n ||
              "close" === n ||
              "op" === n ||
              "comma" === n)
          : "open" === o && (i = "num" === n || "close" === n || "op" === n),
        i && e && " " !== e.charAt(e.length - 1) && (e += " "),
        (e += t),
        ("op" !== o && "comma" !== o) || (e += " "),
        (n = o));
    }
    return (
      (r = e.trim()),
      ot(String(r).replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠"))
    );
    var r;
  }
  function c(t, e) {
    const n = t.map((t) => ({
        t: t.t,
        v: t.v,
        s: t.s,
      })),
      r = [],
      o = (t, e) => {
        const n = {
          t: "num",
          v: t,
        };
        return (null != e && (n.s = e), n);
      },
      s = (t, s) => {
        const i = ((t) => {
          try {
            return pt(ht(t, e));
          } catch (t) {
            return null;
          }
        })(n.slice(t, t + s));
        if (null === i || Number.isNaN(i)) {
          return !1;
        }
        const u = l(n);
        n.splice(t, s, o(i));
        const c = l(n);
        return (u !== c && r.push("= " + c), !0);
      },
      i = (t, e, r) => {
        const o = [];
        for (let e = 0; e + 2 < n.length; e++) {
          "num" !== n[e].t ||
            t.indexOf(n[e + 1].t) < 0 ||
            "num" !== n[e + 2].t ||
            (r && e > 0 && "u-" === n[e - 1].t) ||
            o.push(e);
        }
        return o.length ? (e ? o[o.length - 1] : o[0]) : -1;
      };
    for (let t = 0; t < 24 && (1 !== n.length || "num" !== n[0].t); t++) {
      let t = !1;
      for (let e = 0; e + 3 < n.length; e++) {
        if (
          "id" === n[e].t &&
          "(" === n[e + 1].t &&
          "num" === n[e + 2].t &&
          ")" === n[e + 3].t
        ) {
          t = s(e, 4);
          break;
        }
      }
      if (t) {
        continue;
      }
      for (let e = 0; e < n.length; e++) {
        if (
          "id" === n[e].t &&
          Object.prototype.hasOwnProperty.call(at, n[e].v) &&
          (!n[e + 1] || "(" !== n[e + 1].t)
        ) {
          const r = n[e].v;
          (n.splice(e, 1, o(at[r], r)), (t = !0));
          break;
        }
      }
      if (t) {
        continue;
      }
      for (let e = 0; e + 2 < n.length; e++) {
        if (
          "(" === n[e].t &&
          "num" === n[e + 1].t &&
          ")" === n[e + 2].t &&
          !(e > 0 && "id" === n[e - 1].t)
        ) {
          const s = n[e + 1],
            i = l(n);
          n.splice(e, 3, o(s.v, s.s));
          const u = l(n);
          (i !== u && r.push("= " + u), (t = !0));
          break;
        }
      }
      if (t) {
        continue;
      }
      let e = i(["^"], !0, !1);
      if (e >= 0) {
        if (s(e, 3)) {
          continue;
        }
        return {
          steps: r,
          ok: !1,
        };
      }
      let u = -1;
      for (let t = 0; t + 1 < n.length; t++) {
        if ("u-" === n[t].t && "num" === n[t + 1].t) {
          u = t;
          break;
        }
      }
      if (u >= 0) {
        if (s(u, 2)) {
          continue;
        }
        return {
          steps: r,
          ok: !1,
        };
      }
      if (
        ((e = i(["*", "/"], !1, !0)),
        e < 0 && (e = i(["+", "-"], !1, !0)),
        e >= 0)
      ) {
        if (s(e, 3)) {
          continue;
        }
        return {
          steps: r,
          ok: !1,
        };
      }
      break;
    }
    return {
      steps: r,
      ok: 1 === n.length && "num" === n[0].t,
      final: 1 === n.length && "num" === n[0].t ? pt(n[0].v) : null,
    };
  }
  function a(t) {
    const e = String(t).trim();
    if (!e) {
      return NaN;
    }
    const n = Number(e);
    if (Number.isFinite(n)) {
      return n;
    }
    try {
      return pt(
        ht(ct(lt(it(e))), {
          unknowns: {},
        }),
      );
    } catch (t) {
      return NaN;
    }
  }
  const f = /[₀-₉]+/;
  function h(t) {
    return String(t)
      .split("")
      .map((t) => "₀₁₂₃₄₅₆₇₈₉"[+t])
      .join("");
  }
  function p(t) {
    return String(t).replace(f, "");
  }
  function g(t) {
    const e = [];
    let n = null;
    for (const r of String(t).split(/[,;，；]/)) {
      const t = r.trim();
      if (!t) {
        continue;
      }
      const o = t.match(/^([?][₀-₉]*|[a-zA-Z][a-zA-Z0-9₀-₉]*)\s*=\s*(.+)$/);
      o
        ? ((n = o[1]),
          e.push({
            name: n,
            raw: o[2].trim(),
            num: a(o[2]),
          }))
        : n &&
          Number.isFinite(a(t)) &&
          e.push({
            name: n,
            raw: t,
            num: a(t),
          });
    }
    return e;
  }
  function m(t, e, n) {
    return t.map((t) =>
      "?" === t.t && Object.prototype.hasOwnProperty.call(e, "?")
        ? {
            t: "num",
            v: e["?"],
          }
        : "id" !== t.t ||
            !Object.prototype.hasOwnProperty.call(e, t.v) ||
            Object.prototype.hasOwnProperty.call(at, t.v) ||
            (n &&
              n.unknowns &&
              Object.prototype.hasOwnProperty.call(n.unknowns, t.v))
          ? t
          : {
              t: "num",
              v: e[t.v],
            },
    );
  }
  function b(t, e, n) {
    try {
      const r = ht(m(t.left, e, n), n),
        o = ht(m(t.right, e, n), n);
      return {
        ok: Dt(t.op, pt(r - o)),
        left: r,
        right: o,
      };
    } catch (t) {
      return null;
    }
  }
  function y(t) {
    const e = [];
    for (const n of (function (t) {
      const e = String(null == t ? "" : t)
          .replace(/\d*\s*k\s*π/g, " ")
          .replace(/\^\s*\d+/g, " ")
          .match(
            /-?\d*\.?\d+\s*\/\s*\d+|-?\d*\s*π\s*\/\s*\d+|-?π\s*\/\s*\d+|-?\d+(?:\.\d+)?|-?π/g,
          ),
        n = [];
      if (!e) {
        return n;
      }
      for (const t of e) {
        const e = t.replace(/\s+/g, "");
        if ((e && -1 === n.indexOf(e) && n.push(e), n.length >= 8)) {
          break;
        }
      }
      return n;
    })(t)) {
      const t = a(n);
      Number.isFinite(t) && -1 === e.indexOf(t) && e.push(t);
    }
    return e.sort((t, e) => t - e);
  }
  function d(t, e, n, r, o) {
    if (!n || !n.length) {
      return [];
    }
    const i = Math.max(
        1,
        0.5 * Math.abs(n[0]),
        0.5 * Math.abs(n[n.length - 1]),
      ),
      u = [],
      l = [];
    (u.push(n[0] - i), l.push(e + " < " + s(n[0])));
    for (let t = 0; t < n.length; t++) {
      (u.push(n[t]),
        l.push(e + " = " + s(n[t])),
        t + 1 < n.length &&
          (u.push((n[t] + n[t + 1]) / 2),
          l.push(s(n[t]) + " < " + e + " < " + s(n[t + 1]))));
    }
    (u.push(n[n.length - 1] + i), l.push(e + " > " + s(n[n.length - 1])));
    const c = t.length > 1,
      a = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
      f = k(["，取 ", ", take ", ", take "]),
      h = k(["：", ": ", ": "]),
      p = k([" ；", " ; ", " ; "]),
      g = k(["无定义", "undefined", "无定义 (Undefined)"]),
      m = (t) => {
        const e = s(t);
        if (!Number.isFinite(t) || !/\./.test(e)) {
          return e;
        }
        if (e.split(".")[1].length <= 6) {
          return e;
        }
        const n = Number(t.toFixed(6));
        return 0 === n ? e : String(n);
      },
      y = k(
        c
          ? ["不等式组成立", "the system holds", "不等式组成立 (Holds)"]
          : ["不等式成立", "the inequality holds", "不等式成立 (Holds)"],
      ),
      d = k(
        c
          ? [
              "不等式组不成立",
              "the system does not hold",
              "不等式组不成立 (Fails)",
            ]
          : [
              "不等式不成立",
              "the inequality does not hold",
              "不等式不成立 (Fails)",
            ],
      ),
      N = [
        k([
          "按分界点划分数轴，逐段取点代入检验（真实计算）：",
          "Split the number line at these points and test one sample in each part:",
          "按分界点划分数轴并逐段取点代入 (Test intervals)：",
        ]),
      ];
    for (let i = 0; i < u.length; i++) {
      const x = {};
      x[e] = u[i];
      const M = -1 !== n.indexOf(u[i]) ? "" : f + e + " = " + s(u[i]),
        v = [];
      let k = !0;
      for (let e = 0; e < t.length; e++) {
        const n = b(t[e], x, o),
          l = c ? (a[e] || e + 1 + ".") + " " : "";
        if (n) {
          if ((n.ok || (k = !1), c)) {
            v.push(
              l +
                "左边 = " +
                m(pt(n.left)) +
                "，右边 = " +
                m(pt(n.right)) +
                "，" +
                (n.ok ? r.holds : r.fails),
            );
          } else {
            const t = pt(n.left - n.right),
              e = Number.isNaN(t),
              o = e ? "" : t > 0 ? " > 0" : t < 0 ? " < 0" : "";
            v.push(
              "f(" +
                s(u[i]) +
                ") = " +
                (e ? g : m(t) + o) +
                "，" +
                (n.ok ? r.holds : r.fails),
            );
          }
        } else {
          ((k = !1), v.push(l + g));
        }
      }
      N.push("  " + l[i] + M + h + v.join(p) + " → " + (k ? y : d));
    }
    return N;
  }
  function N(t) {
    const e = String(null == t ? "" : t);
    let n = 0;
    for (const t of e) {
      if ("(" === t || "[" === t || "{" === t) {
        n++;
      } else if (")" === t || "]" === t || "}" === t) {
        n > 0 && n--;
      } else if (("," === t || "，" === t) && 0 === n) {
        return !0;
      }
    }
    return !1;
  }
  function x(t, e) {
    const n = [];
    for (const r of t.terms) {
      const t = Object.keys(r.v);
      let o = 0;
      if (1 === t.length && t[0] === e) {
        if (((o = r.v[e]), !Number.isInteger(o) || o < 1 || o > 12)) {
          return null;
        }
      } else if (0 !== t.length) {
        return null;
      }
      if (!Number.isFinite(r.c)) {
        return null;
      }
      n[o] = (n[o] || 0) + r.c;
    }
    if (0 === n.length) {
      return null;
    }
    const r = [];
    for (let t = 0; t < n.length; t++) {
      r.push(n[t] || 0);
    }
    for (; r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12;) {
      r.pop();
    }
    return 1 === r.length && Math.abs(r[0]) < 1e-12
      ? null
      : r.every((t) => Number.isFinite(t))
        ? r
        : null;
  }
  function M(t) {
    const e = (function (t) {
      const e = (t) => {
          const e = t.slice(),
            n = Math.max.apply(null, [1].concat(e.map(Math.abs)));
          for (; e.length > 1 && Math.abs(e[e.length - 1]) < 1e-10 * n;) {
            e.pop();
          }
          return e;
        },
        n = (t, n) => {
          const r = n.length - 1,
            o = n[r];
          if (r < 1 || !Number.isFinite(o) || Math.abs(o) < 1e-14) {
            return null;
          }
          const s = t.slice();
          for (let t = s.length - 1 - r; t >= 0; t--) {
            const e = s[t + r] / o;
            if (!Number.isFinite(e)) {
              return null;
            }
            for (let o = 0; o <= r; o++) {
              s[t + o] -= e * n[o];
            }
          }
          const i = s.slice(0, Math.min(s.length, r));
          return e(i.length ? i : [0]);
        },
        r = [e(t.slice())];
      if (r[0].length <= 1) {
        return r;
      }
      var o;
      r.push(
        e((o = r[0]).length <= 1 ? [0] : o.slice(1).map((t, e) => t * (e + 1))),
      );
      for (let t = 0; t < 16; t++) {
        const t = r[r.length - 1];
        if (t.length <= 1) {
          break;
        }
        const o = n(r[r.length - 2], t);
        if (!o || o.every((t) => Math.abs(t) < 1e-12)) {
          break;
        }
        const s = e(o.map((t) => -t));
        if (!s.length || s.every((t) => Math.abs(t) < 1e-12)) {
          break;
        }
        r.push(s);
      }
      return r;
    })(t);
    if (e.length < 2) {
      return t.length > 1 ? 1 : 0;
    }
    const n = (t, e) => {
        const n = t.length - 1,
          r = t[n];
        if (!Number.isFinite(r) || 0 === r) {
          return 0;
        }
        let o = r > 0 ? 1 : -1;
        return (e && n % 2 == 1 && (o = -o), o);
      },
      r = (t) => {
        let r = 0,
          o = 0;
        for (const s of e) {
          const e = n(s, t);
          e && (r && e !== r && o++, (r = e));
        }
        return o;
      },
      o = r(!0) - r(!1);
    return Number.isInteger(o) && o >= 0 ? o : null;
  }
  function v(t) {
    return t.map((t) =>
      t && "?" === t.t
        ? {
            t: "id",
            v: "?",
          }
        : t,
    );
  }
  function k(t) {
    return e(t[0], t[1], t[2]);
  }
  function E(t, e, n, r) {
    const o = String(null == n ? "" : n).trim();
    return "error" === t
      ? null
      : k(
          "empty" === e
            ? [
                "所以原方程（组）无解，解集为 " + o + "。",
                "Therefore there is no solution; the solution set is " +
                  o +
                  ".",
                "所以 (Therefore)：无解，解集为 " + o + "。",
              ]
            : "any" === e
              ? [
                  "所以原不等式恒成立，解为 " + o + "。",
                  "Therefore the inequality holds for all real numbers; the solution is " +
                    o +
                    ".",
                  "所以 (Therefore)：恒成立，解为 " + o + "。",
                ]
              : "equation" === t
                ? [
                    "所以原方程的解为 " + o + "。",
                    "Therefore the solution of the equation is " + o + ".",
                    "所以 (Therefore)：原方程的解为 " + o + "。",
                  ]
                : "equationSystem" === t
                  ? [
                      "所以原方程组的解为 " + o + "。",
                      "Therefore the solution of the system of equations is " +
                        o +
                        ".",
                      "所以 (Therefore)：原方程组的解为 " + o + "。",
                    ]
                  : "trigEquation" === t
                    ? [
                        "所以原方程的通解为 " + o + "。",
                        "Therefore the general solution of the equation is " +
                          o +
                          ".",
                        "所以 (Therefore)：原方程的通解为 " + o + "。",
                      ]
                    : "inequality" === t
                      ? [
                          "所以原不等式的解为 " + o + "。",
                          "Therefore the solution of the inequality is " +
                            o +
                            ".",
                          "所以 (Therefore)：原不等式的解为 " + o + "。",
                        ]
                      : "ineqSystem" === t
                        ? [
                            "所以原不等式组的解为 " + o + "。",
                            "Therefore the solution of the system of inequalities is " +
                              o +
                              ".",
                            "所以 (Therefore)：原不等式组的解为 " + o + "。",
                          ]
                        : "arithmetic" === t
                          ? [
                              "所以原式的值为 " + o + "。",
                              "Therefore the value of the expression is " +
                                o +
                                ".",
                              "所以 (Therefore)：原式的值为 " + o + "。",
                            ]
                          : "polynomial" === t
                            ? [
                                "所以原式化简为 " + o + "。",
                                "Therefore the expression simplifies to " +
                                  o +
                                  ".",
                                "所以 (Therefore)：原式化简为 " + o + "。",
                              ]
                            : "comparison" === t
                              ? !0 === r
                                ? [
                                    "所以该比较式成立。",
                                    "Therefore the comparison holds.",
                                    "所以 (Therefore)：该比较式成立。",
                                  ]
                                : !1 === r
                                  ? [
                                      "所以该比较式不成立。",
                                      "Therefore the comparison does not hold.",
                                      "所以 (Therefore)：该比较式不成立。",
                                    ]
                                  : [
                                      "所以比较结果为 " + o + "。",
                                      "Therefore the comparison result is " +
                                        o +
                                        ".",
                                      "所以 (Therefore)：比较结果为 " +
                                        o +
                                        "。",
                                    ]
                              : [
                                  "所以结果为 " + o + "。",
                                  "Therefore the result is " + o + ".",
                                  "所以 (Therefore)：结果为 " + o + "。",
                                ],
        );
  }
  function w(t, e, n) {
    try {
      return l(m(t.left, e, n))
        .replace(/\s*\*\s*/g, "×")
        .replace(/\s+/g, "");
    } catch (t) {
      return "";
    }
  }
  function S(t, e, n, r, o, i) {
    const u = s(pt(e.left)),
      l = s(pt(e.right)),
      c = n ? "原方程组" : "原方程",
      a = n ? "the system of equations" : "the original equation",
      f = r && o ? w(r, o, i) : "",
      h = f && f !== u ? f + " = " + u : u;
    return e.ok
      ? k([
          "检验：把 " + t + " 代入" + c + "，左边 = " + h + " = 右边，成立。",
          "Check: substitute " +
            t +
            " into " +
            a +
            ": left = " +
            h +
            " = right, holds.",
          "检验 (Check)：把 " +
            t +
            " 代入 (Substitute) " +
            c +
            "：左边 = " +
            h +
            " = 右边，成立 (Holds)。",
        ])
      : k([
          "检验：把 " +
            t +
            " 代入" +
            c +
            "，左边 = " +
            h +
            "，右边 = " +
            l +
            "，不成立。",
          "Check: substitute " +
            t +
            " into " +
            a +
            ": left = " +
            h +
            ", right = " +
            l +
            ", does not hold.",
          "检验 (Check)：把 " +
            t +
            " 代入 (Substitute) " +
            c +
            "：左边 = " +
            h +
            "，右边 = " +
            l +
            "，不成立 (Fails)。",
        ]);
  }
  function T(t, e, n) {
    const r = (t, e) => {
        if (e >= t.length) {
          return null;
        }
        const n = t[e];
        let r;
        if ("(" === n.t) {
          let n = 0;
          r = e;
          for (let o = e; o < t.length; o++) {
            if ("(" === t[o].t) {
              n++;
            } else if (")" === t[o].t && (n--, 0 === n)) {
              r = o + 1;
              break;
            }
          }
          if (0 !== n) {
            return null;
          }
        } else {
          if ("num" !== n.t && "id" !== n.t) {
            return null;
          }
          ((r = e + 1), t[r] && "^" === t[r].t && (r++, t[r] && r++));
        }
        return [e, r];
      },
      o = [];
    for (const e of [t.left, t.right]) {
      if (e) {
        for (let t = 0; t < e.length; t++) {
          if ("/" === e[t].t) {
            const n = r(e, t + 1);
            n && o.push(e.slice(n[0], n[1]));
          }
        }
      }
    }
    const i = o.filter((t) => t.some((t) => "id" === t.t));
    if (!i.length) {
      return null;
    }
    const u = [];
    let c = !1;
    for (const t of i) {
      let r;
      try {
        r = pt(ht(m(t, e, n), n));
      } catch (t) {
        continue;
      }
      const o = l(t)
        .replace(/\s*\*\s*/g, "×")
        .replace(/\s+/g, "")
        .replace(/-/g, "−");
      (u.push(o + " = " + s(r)),
        (!Number.isFinite(r) || Math.abs(r) < 1e-12) && (c = !0));
    }
    if (!u.length) {
      return null;
    }
    const a = Object.keys(e)
        .map((t) => t + " = " + s(e[t]))
        .join(" , "),
      f = u.join("，");
    return k(
      c
        ? [
            "检验：当 " +
              a +
              " 时，分母 " +
              f +
              "，故 " +
              a +
              " 是增根，舍去。",
            "Check: at " +
              a +
              ", denominator " +
              f +
              ", so " +
              a +
              " is extraneous and discarded.",
            "检验 (Check)：当 " +
              a +
              " 时，分母 " +
              f +
              "，故 " +
              a +
              " 是增根 (Extraneous)，舍去。",
          ]
        : [
            "检验：当 " +
              a +
              " 时，分母 " +
              f +
              " ≠ 0，故 " +
              a +
              " 是原方程的解。",
            "Check: at " +
              a +
              ", denominator " +
              f +
              " ≠ 0, so " +
              a +
              " is a solution of the original equation.",
            "检验 (Check)：当 " +
              a +
              " 时，分母 " +
              f +
              " ≠ 0，故 " +
              a +
              " 是原方程的解 (Solution)。",
          ],
    );
  }
  function q(t) {
    return String(t)
      .replace(/\s*\^\s*/g, "^")
      .replace(/\s*([+\-])\s*/g, "$1")
      .trim();
  }
  function O(t) {
    return q(l(t));
  }
  function R(t) {
    return q(String(t).replace(/ ∧ /g, ", ")).replace(/,(?=\S)/g, ", ");
  }
  const F = [
    null,
    ["第一象限", "the first quadrant"],
    ["第二象限", "the second quadrant"],
    ["第三象限", "the third quadrant"],
    ["第四象限", "the fourth quadrant"],
  ];
  function A(t) {
    const e = F[t.quadrant];
    return [
      (t.unit ? "单位圆" : "半径为 " + t.radiusText + " 的圆") +
        "在" +
        e[0] +
        "内的四分之一圆盘",
      "the quarter disk of " +
        (t.unit
          ? "the unit circle"
          : "the circle with radius " + t.radiusText) +
        " in " +
        e[1],
    ];
  }
  function j(t) {
    const e = (t) =>
        String(t)
          .replace(/\s*\*\s*/g, "*")
          .replace(/\s*\/\s*/g, "/"),
      n = e(O(t.left)),
      r = O(t.right);
    return "0" === r
      ? n
      : n + " - " + e(/^-?\d+(?:\.\d+)?$/.test(r) ? r : "(" + r + ")");
  }
  function P(t, e, n) {
    let r;
    try {
      r = Rt(t, n);
    } catch (t) {
      return null;
    }
    if (!r || !Array.isArray(r.terms)) {
      return null;
    }
    let o = 0,
      s = 0;
    for (const t of r.terms) {
      const n = Object.keys(t.v || {});
      if (0 === n.length) {
        o += t.c;
      } else {
        if (1 !== n.length || n[0] !== e || 1 !== t.v[e]) {
          return null;
        }
        s += t.c;
      }
    }
    return Number.isFinite(o) && Number.isFinite(s) ? [pt(o), pt(s)] : null;
  }
  function B(t, e, n) {
    let r;
    try {
      r = Rt(v(t), n);
    } catch (t) {
      return null;
    }
    const o = {
        c0: 0,
      },
      s = e[0],
      i = e[1];
    ((o[s] = 0), (o[i] = 0));
    for (const t of r.terms) {
      const e = Object.keys(t.v);
      if (0 !== e.length) {
        if (1 !== e.length || e[0] !== s || 1 !== t.v[s]) {
          if (1 !== e.length || e[0] !== i || 1 !== t.v[i]) {
            return null;
          }
          o[i] += t.c;
        } else {
          o[s] += t.c;
        }
      } else {
        o.c0 += t.c;
      }
    }
    return [pt(o[s]), pt(o[i]), pt(o.c0)];
  }
  const U = (function () {
    const t = {},
      e = {
        sin: {
          0: "0",
          30: "1/2",
          45: "√2/2",
          60: "√3/2",
          90: "1",
          180: "0",
          270: "−1",
          360: "0",
        },
        cos: {
          0: "1",
          30: "√3/2",
          45: "√2/2",
          60: "1/2",
          90: "0",
          180: "−1",
          270: "0",
          360: "1",
        },
        tan: {
          0: "0",
          30: "√3/3",
          45: "1",
          60: "√3",
          180: "0",
          360: "0",
        },
      };
    for (const n of Object.keys(e)) {
      for (const r of Object.keys(e[n])) {
        let o;
        try {
          o =
            "sin" === n
              ? Math.sin((r * Math.PI) / 180)
              : "cos" === n
                ? Math.cos((r * Math.PI) / 180)
                : Math.tan((r * Math.PI) / 180);
        } catch (t) {
          o = NaN;
        }
        t[n + "|" + r] = {
          exact: e[n][r],
          num: pt(Math.abs(o) < 1e-12 ? 0 : o),
        };
      }
    }
    return t;
  })();
  function z(t) {
    return String(null == t ? "" : t).replace(
      /([-−]?)(\d+\.\d+)/g,
      (t, e, n) => {
        const r = (function (t) {
          if (!Number.isFinite(t) || Number.isInteger(t)) {
            return null;
          }
          const e = Math.abs(t);
          let n = 0,
            r = 1,
            o = 1,
            s = 0,
            i = e;
          for (let t = 0; t < 40; t++) {
            const t = Math.floor(i),
              u = t * o + n,
              l = t * s + r;
            if (l > 1e3) {
              break;
            }
            if (Math.abs(u / l - e) < 1e-9) {
              return {
                p: u,
                q: l,
              };
            }
            ((n = o), (r = s), (o = u), (s = l));
            const c = i - t;
            if (c < 1e-14) {
              break;
            }
            i = 1 / c;
          }
          return null;
        })(Number(n));
        return r ? (1 === r.q ? e + r.p : e + r.p + "/" + r.q) : t;
      },
    );
  }
  function I(t) {
    if ("string" == typeof t) {
      return z(t);
    }
    if ("number" == typeof t && Number.isFinite(t)) {
      const e = z(String(t));
      return e === String(t) ? t : e;
    }
    return t;
  }
  function C(t, e) {
    const n = (function (t) {
      const e = [],
        n = {},
        r = (t) => {
          if (n[t[0]]) {
            return;
          }
          n[t[0]] = !0;
          const r = t[1],
            o = Number(t[2]),
            s = r + "|" + o;
          Object.prototype.hasOwnProperty.call(U, s) &&
            e.push({
              fn: r,
              deg: o,
              exact: U[s].exact,
              num: U[s].num,
              raw: t[0],
            });
        },
        o = String(t),
        s = /(sin|cos|tan)\s*\(\s*(-?\d+(?:\.\d+)?)\s*°\s*\)/g;
      let i;
      for (; null !== (i = s.exec(o));) {
        r(i);
      }
      const u = o.replace(s, ""),
        l = /(sin|cos|tan)\s*(-?\d+(?:\.\d+)?)\s*°/g;
      for (; null !== (i = l.exec(u));) {
        r(i);
      }
      return e.length ? e : null;
    })(t);
    if (!n) {
      return null;
    }
    if (/[a-zA-Z?]/.test(t.replace(/sin|cos|tan|deg/gi, ""))) {
      return null;
    }
    const r = [],
      o = {},
      s = [];
    for (const t of n) {
      const e = t.fn + "|" + t.deg;
      o[e] || ((o[e] = !0), s.push(t.fn + t.deg + "° = " + t.exact));
    }
    r.push(
      k([
        "∵ " + s.join("，"),
        "Since " + s.join(", "),
        "∵ (Since) " + s.join("，"),
      ]),
    );
    let i = t;
    for (const t of n) {
      const e = "(" + t.exact + ")";
      i = i.split(t.raw).join(e);
    }
    return (
      (i = q(i.replace(/\*/g, "×").replace(/\s+/g, ""))),
      r.push(
        k([
          "∴ 原式 = " + i,
          "Therefore the expression = " + i,
          "∴ 原式 (Expr) = " + i,
        ]),
      ),
      {
        lines: r,
      }
    );
  }
  function V(t) {
    const e = [];
    if (!Array.isArray(t)) {
      return e;
    }
    for (let n = 0; n < t.length - 1; n++) {
      if ("id" === t[n].t && "log" === t[n].v && "(" === t[n + 1].t) {
        let r = 0,
          o = n + 2,
          s = n + 2;
        const i = [];
        for (; o < t.length; o++) {
          const e = t[o];
          if ("(" === e.t) {
            r++;
          } else if (")" === e.t) {
            if (0 === r) {
              i.push(t.slice(s, o));
              break;
            }
            r--;
          } else {
            "," === e.t && 0 === r && (i.push(t.slice(s, o)), (s = o + 1));
          }
        }
        (e.push({
          args: i,
          start: n,
          end: o,
        }),
          (n = o));
      }
    }
    return e;
  }
  function L(t, e) {
    try {
      return ht(t, e);
    } catch (t) {
      return NaN;
    }
  }
  function $(t, e) {
    if (!Array.isArray(t)) {
      return null;
    }
    let n = -1,
      r = 0;
    for (let e = 0; e < t.length; e++) {
      const o = t[e].t;
      if ("(" === o) {
        r++;
      } else if (")" === o) {
        r--;
      } else if ("^" === o && 0 === r) {
        if (-1 !== n) {
          return null;
        }
        n = e;
      }
    }
    if (n < 1 || n >= t.length - 1) {
      return null;
    }
    const o = t.slice(0, n),
      s = L(o, e);
    if (!Number.isFinite(s) || s <= 0 || Math.abs(s - 1) < 1e-12) {
      return null;
    }
    const i = l(o);
    let u = t.slice(n + 1);
    for (; u.length >= 2 && "(" === u[0].t && ")" === u[u.length - 1].t;) {
      let t = 0,
        e = !0;
      for (let n = 0; n < u.length; n++) {
        if ("(" === u[n].t) {
          t++;
        } else if (")" === u[n].t && (t--, 0 === t && n !== u.length - 1)) {
          e = !1;
          break;
        }
      }
      if (!e) {
        break;
      }
      u = u.slice(1, -1);
    }
    const c = [];
    let a = [],
      f = 0;
    for (const t of u) {
      ("(" === t.t ? f++ : ")" === t.t && f--,
        "+" === t.t && 0 === f ? (c.push(a), (a = [])) : a.push(t));
    }
    if ((a.length && c.push(a), !c.length)) {
      return null;
    }
    const h = [];
    for (const t of c) {
      const n = V(t);
      if (1 !== n.length || 0 !== n[0].start || n[0].end !== t.length - 1) {
        return null;
      }
      const r = n[0].args;
      if (r.length < 1 || r.length > 2) {
        return null;
      }
      const o = r[0];
      if (!o.length) {
        return null;
      }
      const i = 2 === r.length ? L(r[1], e) : 10;
      if (!Number.isFinite(i) || Math.abs(i - s) > 1e-9) {
        return null;
      }
      h.push(o);
    }
    return {
      a: s,
      baseTxt: i,
      mantissas: h,
    };
  }
  function Z(t, e, n, r, o, i) {
    const l = t.length > 1,
      c = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
      a = [];
    if (l) {
      const e = t.map(
        (t, e) => (c[e] || e + 1 + ".") + " " + j(t) + " " + u(t.op) + " 0",
      );
      a.push(
        k([
          "移项，把各不等式化为标准形式：" + e.join(" ；") + "。",
          "Rearrange each inequality into standard form: " +
            e.join(" ; ") +
            ".",
          "移项化为标准形式 (Standard form)：" + e.join(" ；") + "。",
        ]),
      );
    } else {
      const n = t[0];
      a.push(
        k([
          "移项，化为标准形式：记 f(" +
            e +
            ") = " +
            j(n) +
            "，则原不等式即 f(" +
            e +
            ") " +
            u(n.op) +
            " 0。",
          "Rearrange into standard form: let f(" +
            e +
            ") = " +
            j(n) +
            "; the inequality becomes f(" +
            e +
            ") " +
            u(n.op) +
            " 0.",
          "移项化为标准形式 (Standard form)：记 f(" +
            e +
            ") = " +
            j(n) +
            "，原不等式即 f(" +
            e +
            ") " +
            u(n.op) +
            " 0。",
        ]),
      );
    }
    let f = !1;
    !l &&
      n.length &&
      (f = n.every((n) => {
        const r = b(
          t[0],
          ((t) => {
            const n = {};
            return ((n[e] = t), n);
          })(n),
          i,
        );
        return r && Math.abs(pt(r.left - r.right)) < 1e-6;
      }));
    const h = n.map((t) => e + " = " + s(t)).join(" , ");
    a.push(
      k(
        f
          ? [
              "令 f(" + e + ") = 0，解得临界点 " + h + "。",
              "Setting f(" + e + ") = 0 gives the critical points " + h + ".",
              "令 f(" + e + ") = 0 得临界点 (Critical points)：" + h + "。",
            ]
          : [
              (l ? "由各约束确定分界点 " : "由对应方程与定义域确定分界点 ") +
                h +
                "。",
              "The boundaries are " + h + ".",
              "确定分界点 (Boundaries)：" + h + "。",
            ],
      ),
    );
    for (const r of d(t, e, n, o, i)) {
      a.push(r);
    }
    return (
      a.push(
        k([
          "把成立的各段合并，得 " + r + "。",
          "Combining the valid parts gives " + r + ".",
          "合并成立各段 (Combine)：" + r + "。",
        ]),
      ),
      a
    );
  }
  function X(t, e, n, r) {
    const o = String(null == n ? "" : n).trim(),
      s = (t, e, n) => k([t, e, n]);
    if ("any" === e) {
      return s(
        "该式对任意实数恒成立，解为 " + o + "。",
        "The condition holds for all real numbers; the solution is " + o + ".",
        "对任意实数恒成立 (All reals)，解为 " + o + "。",
      );
    }
    if ("empty" === e) {
      return s(
        "该式无解，解集为空集 " + o + "。",
        "There is no solution; the solution set is empty (" + o + ").",
        "无解 (No solution)，解集为空集 " + o + "。",
      );
    }
    if ("error" === t) {
      return s(
        "该式计算无定义，无法得到结果。",
        "The expression is undefined; no result can be obtained.",
        "计算无定义 (Undefined)，无法得到结果。",
      );
    }
    if ("arithmetic" === t) {
      return s(
        "原式的值为 " + o + "。",
        "The value of the expression is " + o + ".",
        "原式的值为 (Value)：" + o + "。",
      );
    }
    if ("comparison" === t) {
      return !0 === r
        ? s(
            "该比较式成立，结果为真。",
            "The comparison holds; the result is true.",
            "该比较式成立 (holds)，结果为真 (true)。",
          )
        : !1 === r
          ? s(
              "该比较式不成立，结果为假。",
              "The comparison does not hold; the result is false.",
              "该比较式不成立 (does not hold)，结果为假 (false)。",
            )
          : s(
              "比较结果为 " + o + "。",
              "The comparison yields " + o + ".",
              "比较结果为 (Result)：" + o + "。",
            );
    }
    if ("polynomial" === t) {
      return s(
        "原式化简为 " + o + "。",
        "The expression simplifies to " + o + ".",
        "原式化简为 (Simplifies to)：" + o + "。",
      );
    }
    if ("trigEquation" === t) {
      return s(
        "方程的通解为 " + o + "。",
        "The general solution of the equation is " + o + ".",
        "方程的通解为 (General solution)：" + o + "。",
      );
    }
    if ("equationSystem" === t) {
      return s(
        "方程组的解为 " + o + "。",
        "The solution of the system of equations is " + o + ".",
        "方程组的解为 (System solution)：" + o + "。",
      );
    }
    if ("equation" === t) {
      return s(
        "方程的解为 " + o + "。",
        "The solution of the equation is " + o + ".",
        "方程的解为 (Solution)：" + o + "。",
      );
    }
    if ("ineqSystem" === t) {
      return s(
        "不等式组的解为 " + o + "。",
        "The solution of the system of inequalities is " + o + ".",
        "不等式组的解为 (System solution)：" + o + "。",
      );
    }
    if ("inequality" === t) {
      const t = (function (t) {
        const e = String(null == t ? "" : t).trim();
        if (!e || "∅" === e || -1 !== e.indexOf("∈") || /[∧∩,，]/.test(e)) {
          return null;
        }
        const n = {
            "≥": "ge",
            "≤": "le",
            ">": "gt",
            "<": "lt",
            "=": "eq",
          },
          r = {
            gt: "lt",
            lt: "gt",
            ge: "le",
            le: "ge",
            eq: "eq",
          },
          o = {
            gt: ["大于", "greater than"],
            lt: ["小于", "less than"],
            ge: ["不小于", "at least"],
            le: ["不大于", "at most"],
            eq: ["等于", "equal to"],
          },
          s = (t) =>
            /^-?(?:\d+(?:\.\d+)?|π(?:\/\d+)?|\d*√\d+)$/.test(
              String(t).replace(/\s/g, ""),
            ),
          i = [];
        for (const t of e.split(/\s*(?:∨|∪|;)\s*/).filter(Boolean)) {
          const e = t.trim(),
            o =
              /^(.+?)\s*(≤|≥|<|>)\s*([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>)\s*(.+)$/.exec(
                e,
              );
          if (o) {
            const t = o[1].trim(),
              e = o[5].trim();
            if (!s(t) || !s(e)) {
              return null;
            }
            i.push({
              nm: o[3],
              pieces: [
                [r[n[o[2]]], t],
                [n[o[4]], e],
              ],
            });
            continue;
          }
          const u = /^([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>|=)\s*(.+)$/.exec(e);
          if (u && s(u[3])) {
            i.push({
              nm: u[1],
              pieces: [[n[u[2]], u[3].trim()]],
            });
            continue;
          }
          const l = /^(.+?)\s*(≤|≥|<|>|=)\s*([A-Za-z?][A-Za-z0-9_]*)$/.exec(e);
          if (!l || !s(l[1])) {
            return null;
          }
          i.push({
            nm: l[3],
            pieces: [[r[n[l[2]]], l[1].trim()]],
          });
        }
        if (!i.length) {
          return null;
        }
        const u = i[0].nm;
        if (i.some((t) => t.nm !== u)) {
          return null;
        }
        if (
          1 === i.length &&
          1 === i[0].pieces.length &&
          "eq" === i[0].pieces[0][0]
        ) {
          const t = i[0].pieces[0][1];
          return [
            u + " 只能取 " + t,
            u + " can only be " + t,
            u + " 只能取 " + t + " (can only be " + t + ")",
          ];
        }
        const l = i.map((t) =>
            t.pieces.map((t) => o[t[0]][0] + " " + t[1]).join(" 且"),
          ),
          c = i.map((t) =>
            t.pieces.map((t) => o[t[0]][1] + " " + t[1]).join(" and "),
          );
        return [
          u + " 取" + l.join(" 或") + " 的一切实数",
          u + " can be any real number " + c.join(" or "),
          u +
            " 取" +
            l.join(" 或") +
            " 的一切实数 (any real number " +
            c.join(" or ") +
            ")",
        ];
      })(o);
      return t
        ? s(
            "不等式的解为 " + o + "，即 " + t[0] + "。",
            "The solution of the inequality is " + o + ", i.e. " + t[1] + ".",
            "不等式的解为 (Solution)：" + o + "，即 (i.e.) " + t[2] + "。",
          )
        : s(
            "不等式的解为 " + o + "。",
            "The solution of the inequality is " + o + ".",
            "不等式的解为 (Solution)：" + o + "。",
          );
    }
    return s(
      "结果为 " + o + "。",
      "The result is " + o + ".",
      "结果为 (Result)：" + o + "。",
    );
  }
  function H(t, n, r, o, s) {
    const i = e("解：", "Solution: ", "解 (Solution)："),
      u = e("答：", "Answer: ", "答 (Answer)：");
    return [
      i + t,
      k([
        "综上，不存在实数 " + n + " 使其成立，故原不等式（组）无解。",
        "In no part does the condition hold, so there is no real solution for " +
          n +
          ".",
        "综上 (No solution)：无解。",
      ]),
      k([
        "因此解集为 " + t + "。",
        "Hence the solution set is " + t + ".",
        "因此解集为 (Solution set)：" + t + "。",
      ]),
      E(r, o, t, s) || "∴ " + t,
      u + X(r, o, t, s),
    ];
  }
  function D(t) {
    return String(t)
      .replace(/(\d+\.\d{7,})/g, (t) => {
        const e = Number(Number(t).toFixed(6));
        return 0 === e ? t : String(e);
      })
      .replace(/\s*([*/^+\-])\s*/g, "$1")
      .replace(/(\d)\*([A-Za-z?])(?![A-Za-z0-9_(])/g, "$1$2")
      .trim();
  }
  function G(t, e) {
    const n = (e && e.unknowns) || {},
      r = [],
      o = (t) => {
        for (let e = 0; e < t.length; e++) {
          const o = t[e];
          let s = null;
          if (
            ("?" === o.t
              ? (s = "?")
              : "id" !== o.t ||
                Object.prototype.hasOwnProperty.call(at, o.v) ||
                (t[e + 1] && "(" === t[e + 1].t) ||
                (s = o.v),
            !s || !Object.prototype.hasOwnProperty.call(n, s))
          ) {
            continue;
          }
          const i = Number(n[s]);
          Number.isFinite(i) &&
            !r.some((t) => t.name === s) &&
            r.push({
              name: s,
              val: i,
            });
        }
      };
    return (o(t.left), o(t.right), r);
  }
  function _(t, e) {
    const n = (e && e.unknowns) || {};
    return t.map((e, r) => {
      let o = null;
      if (
        ("?" === e.t
          ? (o = "?")
          : "id" !== e.t ||
            Object.prototype.hasOwnProperty.call(at, e.v) ||
            (t[r + 1] && "(" === t[r + 1].t) ||
            (o = e.v),
        o && Object.prototype.hasOwnProperty.call(n, o))
      ) {
        const e = Number(n[o]);
        if (Number.isFinite(e)) {
          const n = t[r + 1],
            o = t[r - 1];
          return e < 0 &&
            ((n && "^" === n.t) ||
              (o &&
                ("u-" === o.t ||
                  -1 !== ["+", "-", "*", "/", "^"].indexOf(o.t))))
            ? {
                t: "num",
                v: e,
                s: "(" + s(e) + ")",
              }
            : {
                t: "num",
                v: e,
              };
        }
      }
      return e;
    });
  }
  function K(t, e) {
    const n = [D(l(t))];
    let r;
    try {
      r = c(t, e);
    } catch (t) {
      return n;
    }
    for (const t of r.steps) {
      const e = D(String(t).replace(/^=\s*/, ""));
      e !== n[n.length - 1] && n.push(e);
    }
    return n;
  }
  function W(t) {
    const e = t.map((t) => t.name + "=" + s(t.val)).join("，"),
      n = t.map((t) => t.name + " = " + s(t.val)).join(", ");
    return k([
      "当" + e + "时，",
      "When " + n + ",",
      "当" + e + "时 (When " + n + ")，",
    ]);
  }
  function Q(t, e) {
    return G(
      {
        left: t,
        right: [],
      },
      e,
    );
  }
  function J(t) {
    return String(t).replace(
      /([A-Za-z?π∞])\*([A-Za-z?π∞])(?![A-Za-z0-9_(])/g,
      "$1$2",
    );
  }
  function Y(t, n, r, o, i) {
    const a = {
        solve: e("解：", "Solution: ", "解 (Solution)："),
        answer: e("答：", "Answer: ", "答 (Answer)："),
        orig: e("原式", "Expression", "原式 (Expr)"),
        items: e("各项：", "Terms: ", "各项 (Terms)："),
        shift: e("移项，得 ", "Rearrange: ", "移项 (Rearrange)："),
        solveR: e("解得 ", "Solve: ", "解得 (Solve)："),
        elim: e(
          "逐个消元求解，得 ",
          "Solve by elimination: ",
          "消元 (Eliminate)：",
        ),
        check: e("代入检验：", "Substitute & check:", "检验 (Check)："),
        union: e(
          "综合各约束，得 ",
          "Combine constraints: ",
          "综合 (Combine)：",
        ),
        prin: e(
          "一个周期内的主值为 ",
          "Principal values in one period: ",
          "主值 (Principal)：",
        ),
        period: (t) =>
          e(
            "由周期性（周期 " + t + "），得通解",
            "By periodicity (period " + t + "), the general solution",
            "周期性通解（周期 " + t + "） / Periodic (" + t + ")",
          ),
        comb: e(
          "合并同类项并降幂排列，得 ",
          "Combine like terms & sort by degree: ",
          "合并同类项 (Combine)：",
        ),
        undef: e("计算无定义", "undefined", "计算无定义 (Undefined)"),
        holds: e("成立", "holds", "成立 (Holds)"),
        fails: e("不成立", "does not hold", "不成立 (Fails)"),
      },
      f = String(null == t ? "" : t).trim(),
      h = String(null == n ? "" : n).trim(),
      m = [];
    let N = null,
      q = null,
      U = null,
      z = [],
      I = null;
    try {
      I = ct(lt(it(f)));
    } catch (t) {
      I = null;
    }
    if (I) {
      try {
        U = bt(I);
      } catch (t) {
        U = null;
      }
      if (U) {
        try {
          z = yt(U, i);
        } catch (t) {
          z = [];
        }
      }
    }
    const Y = (t) => l(t.left) + " " + u(t.op) + " " + l(t.right);
    if ("empty" === r) {
      return H(h, z[0] || "x", o, r, q).join("\n");
    }
    const tt =
        "arithmetic" === o &&
        I &&
        "" !== h &&
        Number.isFinite(Number(h)) &&
        Q(I, i).length > 0,
      et =
        "inequality" === o &&
        U &&
        1 === U.length &&
        1 === z.length &&
        "any" !== r &&
        "empty" !== r
          ? (function (t, e, n, r) {
              const o = P(t.left, e, r),
                i = P(t.right, e, r);
              if (!o || !i) {
                return null;
              }
              const l = o[1],
                c = o[0],
                a = i[1],
                f = i[0],
                h = pt(l - a);
              if (!Number.isFinite(h) || Math.abs(h) < 1e-12) {
                return null;
              }
              const p = u(t.op),
                g =
                  h < 0
                    ? {
                        "<": ">",
                        ">": "<",
                        "≤": "≥",
                        "≥": "≤",
                      }[p]
                    : p;
              if (!g) {
                return null;
              }
              const m = pt((f - c) / h);
              if (!Number.isFinite(m)) {
                return null;
              }
              const b = String(null == n ? "" : n).trim();
              if (/[∨∪∧∩,，]/.test(b)) {
                return null;
              }
              const d = b.replace(/^.*?[≤≥<>=]\s*/, "").trim();
              if (!/^-?\d+(?:\.\d+)?$/.test(d)) {
                return null;
              }
              const N = y(b);
              if (1 !== N.length || Math.abs(N[0] - m) > 1e-9) {
                return null;
              }
              if ((/(≤|≥|<|>|=)/.exec(b) || [])[1] !== g) {
                return null;
              }
              const x = (t) => s(pt(t)).replace(/-/g, "−"),
                M = (t, e) =>
                  Math.abs(t - 1) < 1e-12
                    ? e
                    : Math.abs(t + 1) < 1e-12
                      ? "−" + e
                      : x(t) + e,
                v = [],
                E =
                  c > 0
                    ? x(f) + " − " + x(c)
                    : c < 0
                      ? x(f) + " + " + x(-c)
                      : x(f);
              if (0 === a && 0 !== c) {
                const t = c > 0 ? "减去 " + x(c) : "加上 " + x(-c),
                  n =
                    c > 0
                      ? "Subtract " + x(c) + " from both sides"
                      : "Add " + x(-c) + " to both sides";
                (v.push(
                  k([
                    "两边同时" + t + "，得：",
                    n + ":",
                    "两边同时" + t + " (Both sides)：",
                  ]),
                ),
                  v.push(M(l, e) + " " + p + " " + E),
                  v.push(M(h, e) + " " + p + " " + x(f - c)));
              } else {
                0 !== a &&
                  (v.push(
                    k([
                      "移项并合并同类项，得：",
                      "Move the terms in " + e + " to the left and combine:",
                      "移项并合并同类项 (Rearrange)：",
                    ]),
                  ),
                  v.push(M(h, e) + " " + p + " " + x(f - c)));
              }
              if (Math.abs(h - 1) > 1e-12) {
                const t = pt(1 / h),
                  n =
                    Number.isFinite(t) &&
                    Math.abs(t - Math.round(t)) < 1e-9 &&
                    Math.abs(t) > 1,
                  r = n,
                  o = n ? t : h,
                  s = o < 0,
                  i =
                    (r ? "两边同时乘以 " : "两边同时除以 ") +
                    x(o) +
                    (s
                      ? "（负数，不等号方向改变）"
                      : "（正数，不等号方向不变）") +
                    "，得：",
                  u =
                    (r ? "Multiply both sides by " : "Divide both sides by ") +
                    x(o) +
                    (s
                      ? " (negative, reverse the inequality sign)"
                      : " (positive, the sign stays)") +
                    ":";
                (v.push(
                  k([
                    i,
                    u,
                    (r ? "两边同时乘以 " : "两边同时除以 ") +
                      x(o) +
                      "（" +
                      (s ? "变号 / reverse" : "不变号 / sign stays") +
                      "）：",
                  ]),
                ),
                  v.push(e + " " + g + " " + x(m)));
              }
              return {
                lines: v,
              };
            })(U[0], z[0], h, i)
          : null,
      nt =
        "equation" === o ||
        "equationSystem" === o ||
        "polynomial" === o ||
        "inequality" === o ||
        "ineqSystem" === o
          ? U && U.length
            ? (function (t, e) {
                const n = [];
                for (const r of t || []) {
                  for (const t of G(r, e)) {
                    n.some((e) => e.name === t.name) || n.push(t);
                  }
                }
                return n;
              })(U, i)
            : I
              ? Q(I, i)
              : []
          : [],
      rt = nt.length > 0,
      ot = "equation" === o || "equationSystem" === o || "trigEquation" === o,
      st =
        "inequality" === o || "ineqSystem" === o
          ? (function (t) {
              if (!t || !t.length) {
                return null;
              }
              const e = t.join("、"),
                n = t.join(", ");
              return k([
                "设未知数为 " + e + "。",
                "Let the unknown" +
                  (t.length > 1 ? "s" : "") +
                  " be " +
                  n +
                  ".",
                "设未知数为 (Let the unknown be) " + e + "。",
              ]);
            })(z)
          : null,
      ut = "arithmetic" !== o || tt ? null : C(f),
      ft =
        "arithmetic" !== o || tt || ut
          ? null
          : (function (t, e, n) {
              let r;
              try {
                r = ct(lt(it(t)));
              } catch (t) {
                return null;
              }
              const o = V(r);
              if (1 !== o.length) {
                return null;
              }
              if (
                r
                  .filter((t, e) => e < o[0].start || e > o[0].end)
                  .some((t) => "id" === t.t || "?" === t.t)
              ) {
                return null;
              }
              const i = o[0].args;
              if (i.length < 1 || i.length > 2) {
                return null;
              }
              const u = L(i[0], n),
                c = 2 === i.length ? L(i[1], n) : 10;
              if (!Number.isFinite(u) || !Number.isFinite(c)) {
                return null;
              }
              const a = l(i[0]),
                f = 2 === i.length ? l(i[1]) : "10",
                h = Number(e);
              if (!Number.isFinite(h)) {
                return null;
              }
              const p = [];
              return (
                p.push(
                  k([
                    "设 log(" + a + ", " + f + ") = z",
                    "Let log(" + a + ", " + f + ") = z",
                    "设 log(" + a + ", " + f + ") = z (Let)",
                  ]),
                ),
                p.push(
                  k([
                    "由 log(x,y) = z 得 x = y^z，即 " + f + "^z = " + a,
                    "From log(x,y) = z we get x = y^z, i.e. " + f + "^z = " + a,
                    "由 log(x,y)=z ⟹ x=y^z，即 (Then) " + f + "^z = " + a,
                  ]),
                ),
                Number.isInteger(h) && Math.abs(h) < 100
                  ? p.push(
                      k([
                        "即 " + f + "^z = " + f + "^" + h + "，解得 z = " + h,
                        "i.e. " + f + "^z = " + f + "^" + h + ", so z = " + h,
                        "即 z = " + h + " (Solve)",
                      ]),
                    )
                  : p.push(
                      k([
                        "解得 z = " + s(h),
                        "Solving gives z = " + s(h),
                        "解得 (Solve) z = " + s(h),
                      ]),
                    ),
                {
                  lines: p,
                }
              );
            })(f, h, i),
      ht =
        "polynomial" !== o || rt
          ? null
          : (function (t, e, n) {
              let r;
              try {
                r = ct(lt(it(t)));
              } catch (t) {
                return null;
              }
              const o = $(r, n);
              if (!o) {
                return null;
              }
              const s = o.mantissas.map((t) => l(t)),
                i = s.join(" × "),
                u = [];
              return (
                u.push(
                  k([
                    "由 a^log(a,M) = M，及同底对数相加 log(a,M) + log(a,N) = log(a,M·N)：",
                    "By a^log(a,M) = M and log(a,M) + log(a,N) = log(a,M·N):",
                    "由 a^log(a,M)=M，同底对数相加 (Identity)：",
                  ]),
                ),
                s.length > 1 &&
                  u.push(
                    k([
                      "∴ 指数 log(" +
                        s.join(") + log(") +
                        ", " +
                        o.baseTxt +
                        ") = log(" +
                        i +
                        ", " +
                        o.baseTxt +
                        ")",
                      "∴ exponent log(" +
                        s.join(") + log(") +
                        ", " +
                        o.baseTxt +
                        ") = log(" +
                        i +
                        ", " +
                        o.baseTxt +
                        ")",
                      "∴ 指数合并 (Combine) = log(" +
                        i +
                        ", " +
                        o.baseTxt +
                        ")",
                    ]),
                  ),
                u.push(
                  k([
                    "∴ 原式 = " +
                      o.baseTxt +
                      "^log(" +
                      i +
                      ", " +
                      o.baseTxt +
                      ") = " +
                      i,
                    "∴ the expression = " +
                      o.baseTxt +
                      "^log(" +
                      i +
                      ", " +
                      o.baseTxt +
                      ") = " +
                      i,
                    "∴ 原式 (Expr) = " + i,
                  ]),
                ),
                {
                  lines: u,
                }
              );
            })(f, 0, i);
    !!et || "comparison" === o || tt || rt || ot || !!ut || !!ft || !!ht
      ? (m.push(a.solve.trim()),
        st && m.push(st),
        rt
          ? (m.push(W(nt)), m.push(f))
          : (!et && !ot) || ut || ft || ht || m.push(f))
      : st
        ? (m.push(a.solve.trim()),
          m.push(st),
          m.push(I && "arithmetic" === o ? a.orig + " = " + l(I) : f))
        : m.push(
            a.solve + (I && "arithmetic" === o ? a.orig + " = " + l(I) : f),
          );
    const gt =
      !U ||
      1 !== U.length ||
      1 !== z.length ||
      ("equation" !== o && "inequality" !== o)
        ? null
        : (function (t, e, n) {
            try {
              const r = x(qt(Rt(v(t.left), n), Rt(v(t.right), n)), e);
              if (!r) {
                return null;
              }
              const o = M(r);
              if (null == o) {
                return null;
              }
              const s = Zt(t.left, t.right, n, e).map(Ut);
              return {
                degree: r.length - 1,
                sturm: o,
                found: s.length,
                roots: s,
                complete: o === s.length,
              };
            } catch (t) {
              return null;
            }
          })(U[0], z[0], i);
    if ("arithmetic" === o) {
      if (ut) {
        for (const t of ut.lines) {
          m.push(t);
        }
      } else if (ft) {
        for (const t of ft.lines) {
          m.push(t);
        }
      } else if (tt) {
        for (const t of (function (t, e, n) {
          const r = [],
            o = Q(t, e);
          (o.length && r.push(W(o)), r.push(D(l(t))));
          const s = K(_(t, e), e),
            i = s[s.length - 1],
            u = /^-?\d+(?:\.\d+)?$/;
          "" !== n && u.test(i) && u.test(n) && (s[s.length - 1] = n);
          for (const t of s) {
            r.push("=" + t);
          }
          return r;
        })(I, i, h)) {
          m.push(t);
        }
      } else if (I) {
        const t = c(I, i);
        if (t.ok && t.steps.length) {
          for (const e of t.steps) {
            m.push(e);
          }
        } else {
          t.ok && m.push("= " + s(t.final));
        }
      }
    } else if ("comparison" === o) {
      if (U && 1 === U.length) {
        const t = b(U[0], {}, i);
        t && (q = t.ok);
        for (const e of (function (t, e, n, r) {
          const o = u(t.op),
            s = [],
            i = G(t, n);
          (i.length && s.push(W(i)), s.push(D(l(t.left)) + o + D(l(t.right))));
          const c = K(_(t.left, n), n),
            a = K(_(t.right, n), n),
            f = Math.max(c.length, a.length);
          for (let t = 0; t < f; t++) {
            const e =
              c[Math.min(t, c.length - 1)] + o + a[Math.min(t, a.length - 1)];
            e !== s[s.length - 1] && s.push(e);
          }
          return (e && s.push(e.ok ? r.holds : r.fails), s);
        })(U[0], t, i, a)) {
          m.push(e);
        }
      } else {
        m.push(f);
      }
    } else if ("polynomial" === o) {
      if (ht && ht.lines.length) {
        for (const t of ht.lines) {
          m.push(t);
        }
      } else if (rt && I) {
        const t = (function (t, e) {
          const n = _(t, e),
            r = (function (t) {
              if (!t || !t.length) {
                return null;
              }
              const e = [];
              let n = !0;
              for (const r of t) {
                if (n) {
                  if ("num" === r.t || "?" === r.t || "id" === r.t) {
                    (e.push(r), (n = !1));
                    continue;
                  }
                  return null;
                }
                if ("*" !== r.t) {
                  return null;
                }
                n = !0;
              }
              return n ? null : e;
            })(n);
          if (!r) {
            return J(D(l(n)));
          }
          const o = [],
            i = [],
            u = [];
          for (const t of r) {
            "num" === t.t
              ? o.push(t)
              : "id" === t.t && Object.prototype.hasOwnProperty.call(at, t.v)
                ? i.push(t)
                : u.push(t);
          }
          const c = [];
          if (o.length) {
            let t = 1;
            for (const e of o) {
              t *= Number(e.v);
            }
            const e = s(pt(t));
            c.push(t < 0 ? "(" + e + ")" : e);
          }
          for (const t of i) {
            c.push(l([t]));
          }
          for (const t of u) {
            c.push(l([t]));
          }
          return c.join("") || J(D(l(n)));
        })(I, i);
        m.push("=" + t);
        const e = J(D(h));
        e && e !== t && m.push("=" + e);
      } else {
        if (I) {
          const t = (function (t) {
            const e = [];
            let n = [],
              r = 0;
            for (const o of t) {
              ("(" === o.t ? r++ : ")" === o.t && r--,
                0 !== r || ("+" !== o.t && "-" !== o.t) || !n.length
                  ? n.push(o)
                  : (e.push(n),
                    (n =
                      "-" === o.t
                        ? [
                            {
                              t: "u-",
                            },
                          ]
                        : [])));
            }
            return (n.length && e.push(n), e);
          })(I);
          t.length > 1 && m.push(a.items + t.map(l).join(" , "));
        }
        m.push(a.comb + h);
      }
    } else if ("trigEquation" === o) {
      const t = g(h)
        .map((t) => t.raw.replace(/\s*\+\s*\d*\s*k\s*π\s*$/, "").trim())
        .filter(Boolean);
      t.length && m.push(a.prin + t.join(" , "));
      const e = /\d*\s*k\s*π/.exec(h),
        n = e && -1 !== e[0].replace(/\s/g, "").indexOf("2kπ") ? "2π" : "π";
      m.push(a.period(n));
    } else if ("equation" === o || "equationSystem" === o) {
      const t =
          "equation" === o && U && 1 === U.length && 1 === z.length
            ? (function (t, e, n, r) {
                if (!t || "=" !== t.op) {
                  return null;
                }
                const o = P(t.left, e, r),
                  i = P(t.right, e, r);
                if (!o || !i) {
                  return null;
                }
                const u = o[1],
                  l = o[0],
                  c = i[1],
                  a = i[0];
                if (Math.abs(c) > 1e-12) {
                  return null;
                }
                const f = pt(u);
                if (!Number.isFinite(f) || Math.abs(f) < 1e-12) {
                  return null;
                }
                const h = pt((a - l) / f);
                if (!Number.isFinite(h)) {
                  return null;
                }
                const m = g(String(null == n ? "" : n).trim());
                if (1 !== m.length) {
                  return null;
                }
                if (p(m[0].name) !== p(e)) {
                  return null;
                }
                if (
                  !Number.isFinite(m[0].num) ||
                  Math.abs(m[0].num - h) > 1e-9
                ) {
                  return null;
                }
                const b = (t) => s(pt(t)).replace(/-/g, "−"),
                  y = (t) =>
                    Math.abs(t - 1) < 1e-12
                      ? e
                      : Math.abs(t + 1) < 1e-12
                        ? "−" + e
                        : b(t) + e,
                  d = [];
                if (Math.abs(l) > 1e-12) {
                  const t = l > 0 ? " − " : " + ";
                  (d.push(y(f) + " = " + b(a) + t + b(Math.abs(l))),
                    d.push(y(f) + " = " + b(a - l)));
                }
                return (
                  Math.abs(f - 1) > 1e-12 && d.push(e + " = " + b(h)),
                  {
                    lines: d,
                  }
                );
              })(U[0], z[0], h, i)
            : null,
        e =
          !t && "equation" === o && U && 1 === U.length && 1 === z.length
            ? (function (t, e, n, r) {
                if (!t || "=" !== t.op) {
                  return null;
                }
                let o = null;
                try {
                  o = x(qt(Rt(v(t.left), r), Rt(v(t.right), r)), e);
                } catch (t) {
                  o = null;
                }
                if (!o || 3 !== o.length) {
                  return null;
                }
                const i = pt(o[0]),
                  u = pt(o[1]),
                  l = pt(o[2]);
                if (!Number.isFinite(l) || Math.abs(l) < 1e-12) {
                  return null;
                }
                if (!Number.isFinite(u) || !Number.isFinite(i)) {
                  return null;
                }
                const c = pt(u * u - 4 * l * i);
                if (!Number.isFinite(c)) {
                  return null;
                }
                const a = g(String(null == n ? "" : n).trim());
                if (a.length < 1 || a.length > 2) {
                  return null;
                }
                if (
                  a.some((t) => p(t.name) !== p(e) || !Number.isFinite(t.num))
                ) {
                  return null;
                }
                const f = a.map((t) => t.num).sort((t, e) => t - e),
                  h = [],
                  m = (t) => s(pt(t)).replace(/-/g, "−");
                if (c > 1e-12) {
                  const t = Math.sqrt(c),
                    e = [pt((-u + t) / (2 * l)), pt((-u - t) / (2 * l))].sort(
                      (t, e) => t - e,
                    );
                  if (
                    e.length !== f.length ||
                    e.some((t, e) => Math.abs(t - f[e]) > 1e-6)
                  ) {
                    return null;
                  }
                  h.push({
                    sq: t,
                    ddesc: "> 0",
                    cnt: "two",
                  });
                } else {
                  if (!(Math.abs(c) <= 1e-12)) {
                    return null;
                  }
                  {
                    const t = pt(-u / (2 * l));
                    if (1 !== f.length || Math.abs(t - f[0]) > 1e-6) {
                      return null;
                    }
                    h.push({
                      sq: 0,
                      ddesc: "",
                      cnt: "one",
                    });
                  }
                }
                const b = [];
                b.push(
                  k([
                    "这里 a = " +
                      m(l) +
                      "，b = " +
                      m(u) +
                      "，c = " +
                      m(i) +
                      "。",
                    "Here a = " +
                      m(l) +
                      ", b = " +
                      m(u) +
                      ", c = " +
                      m(i) +
                      ".",
                    "这里 (Here) a = " +
                      m(l) +
                      "，b = " +
                      m(u) +
                      "，c = " +
                      m(i) +
                      "。",
                  ]),
                );
                const y = pt(u * u),
                  d = pt(4 * l * i),
                  N = d < 0 ? "+ " + m(-d) : "− " + m(d),
                  M = h[0].ddesc ? " " + h[0].ddesc : "";
                (b.push(
                  k([
                    "Δ = b² − 4ac = (" +
                      m(u) +
                      ")² − 4×" +
                      m(l) +
                      "×" +
                      m(i) +
                      " = " +
                      m(y) +
                      " " +
                      N +
                      " = " +
                      m(c) +
                      M +
                      "，",
                    "Δ = b² − 4ac = (" +
                      m(u) +
                      ")² − 4×" +
                      m(l) +
                      "×" +
                      m(i) +
                      " = " +
                      m(y) +
                      " " +
                      N +
                      " = " +
                      m(c) +
                      M +
                      ",",
                    "Δ = b² − 4ac = (" +
                      m(u) +
                      ")² − 4×" +
                      m(l) +
                      "×" +
                      m(i) +
                      " = " +
                      m(y) +
                      " " +
                      N +
                      " = " +
                      m(c) +
                      M +
                      "，",
                  ]),
                ),
                  b.push(
                    k([
                      "two" === h[0].cnt
                        ? "方程有两个不相等的实数根。"
                        : "方程有两个相等的实数根。",
                      "two" === h[0].cnt
                        ? "The equation has two distinct real roots."
                        : "The equation has two equal real roots.",
                      ("two" === h[0].cnt
                        ? "有两个不等实根 (two distinct roots)"
                        : "有两个相等实根 (equal roots)") + "。",
                    ]),
                  ),
                  b.push(
                    k([
                      "由求根公式 x = (−b ± √Δ) / (2a)，得",
                      "By the quadratic formula x = (−b ± √Δ) / (2a), we get",
                      "求根公式 (Quadratic formula) x = (−b ± √Δ) / (2a)，得",
                    ]),
                  ));
                const E = pt(-u),
                  w = pt(2 * l),
                  S =
                    Math.abs(h[0].sq - Math.round(h[0].sq)) < 1e-12
                      ? m(Math.round(h[0].sq))
                      : "√" + m(c);
                return (
                  b.push(
                    "x = (" +
                      m(E) +
                      " ± √" +
                      m(c) +
                      ") / " +
                      m(w) +
                      " = (" +
                      m(E) +
                      " ± " +
                      S +
                      ") / " +
                      m(w),
                  ),
                  {
                    lines: b,
                  }
                );
              })(U[0], z[0], h, i)
            : null,
        n =
          "equationSystem" === o && U && 2 === U.length && 2 === z.length
            ? (function (t, e, n, r) {
                if (!t || 2 !== t.length || 2 !== e.length) {
                  return null;
                }
                if (t.some((t) => "=" !== t.op)) {
                  return null;
                }
                const o = B(t[0].left, e, r),
                  i = B(t[1].left, e, r),
                  u = B(t[0].right, e, r),
                  l = B(t[1].right, e, r);
                if (!(o && i && u && l)) {
                  return null;
                }
                const c = pt(o[0] - u[0]),
                  a = pt(o[1] - u[1]),
                  f = pt(u[2] - o[2]),
                  h = pt(i[0] - l[0]),
                  m = pt(i[1] - l[1]),
                  y = pt(l[2] - i[2]);
                if (![c, a, f, h, m, y].every(Number.isFinite)) {
                  return null;
                }
                const d = e[0],
                  N = e[1],
                  x = g(String(null == n ? "" : n).trim());
                if (2 !== x.length) {
                  return null;
                }
                const M = {};
                for (const t of x) {
                  M[p(t.name)] = t.num;
                }
                if (!Number.isFinite(M[d]) || !Number.isFinite(M[N])) {
                  return null;
                }
                const v = (t, e, n) => Math.abs(t * M[d] + e * M[N] - n) < 1e-6;
                if (!v(c, a, f) || !v(h, m, y)) {
                  return null;
                }
                const E = (t) => s(pt(t)).replace(/-/g, "−"),
                  S = (t, e) =>
                    (Math.abs(Math.abs(t) - 1) < 1e-12 ? "" : E(Math.abs(t))) +
                    e,
                  T = (t, e, n) =>
                    Math.abs(t) < 1e-12
                      ? ""
                      : (n ? (t < 0 ? "−" : "") : t < 0 ? " − " : " + ") +
                        S(t, e),
                  q = (t, e, n) =>
                    (T(t, d, !0) + T(e, N, !1) + " = " + E(n)).trim(),
                  O = Math.abs(a) > 1e-12 || Math.abs(m) > 1e-12 ? a : c,
                  R = Math.abs(a) > 1e-12 || Math.abs(m) > 1e-12 ? m : h,
                  F = Math.abs(a) > 1e-12 || Math.abs(m) > 1e-12 ? N : d;
                if (Math.abs(O) < 1e-12 || Math.abs(R) < 1e-12) {
                  return null;
                }
                const A = ((t, e) => {
                  for (
                    t = Math.abs(Math.round(t)), e = Math.abs(Math.round(e));
                    e;
                  ) {
                    const n = t % e;
                    ((t = e), (e = n));
                  }
                  return t || 1;
                })(O, R);
                let j = pt(R / A),
                  P = pt(-O / A);
                j < 0 && ((j = -j), (P = -P));
                const U = pt(j * (F === N ? c : a) + P * (F === N ? h : m));
                let z = pt(j * f + P * y);
                if (Math.abs(U) < 1e-12) {
                  return null;
                }
                let I = U;
                I < 0 && ((I = -I), (z = -z));
                const C = F === N ? d : N,
                  V =
                    (Math.abs(j - 1) < 1e-12 || E(j),
                    Math.abs(P) < 1e-12 || Math.abs(Math.abs(P) - 1) < 1e-12
                      ? ""
                      : E(Math.abs(P)) + "×"),
                  L = [];
                (L.push("① " + q(c, a, f)), L.push("② " + q(h, m, y)));
                const $ =
                  "① " +
                  (0 === P ? "" : (P < 0 ? "− " : "+ ") + V + "②") +
                  "，消去 " +
                  F +
                  "，得";
                (L.push(
                  k([
                    $,
                    $.replace("①", "Eq.①")
                      .replace("②", "Eq.②")
                      .replace("，消去", ", eliminate")
                      .replace("，得", ", get"),
                    $,
                  ]),
                ),
                  L.push(S(I, C) + " = " + E(z)),
                  L.push(C + " = " + E(pt(z / I))));
                const Z = M[C],
                  X = F === N ? m : h,
                  H = pt((C === d ? h : m) * Z);
                L.push(
                  k([
                    "把 " + C + " = " + E(Z) + " 代入 ②，得",
                    "Substitute " + C + " = " + E(Z) + " into Eq.②, get",
                    "把 (Substitute) " + C + " = " + E(Z) + " 代入 ②，得",
                  ]),
                );
                const D = X < 0 ? " − " : " + ";
                (L.push(E(H) + D + S(X, F) + " = " + E(y)),
                  L.push(F + " = " + E(M[F])));
                const G = b(t[0], M, r);
                return (
                  G &&
                    L.push(
                      k([
                        "检验：代入①，" +
                          w(t[0], M, r) +
                          " = " +
                          E(G.left) +
                          "，成立。",
                        "Check: substitute into Eq.①, " +
                          w(t[0], M, r) +
                          " = " +
                          E(G.left) +
                          ", holds.",
                        "检验 (Check)：代入①，" +
                          w(t[0], M, r) +
                          " = " +
                          E(G.left) +
                          "，成立。",
                      ]),
                    ),
                  {
                    lines: L,
                  }
                );
              })(U, z, h, i)
            : null;
      if (t && t.lines && t.lines.length) {
        for (const e of t.lines) {
          m.push(e);
        }
      } else if (e && e.lines && e.lines.length) {
        for (const t of e.lines) {
          m.push(t);
        }
      } else if (n && n.lines && n.lines.length) {
        for (const t of n.lines) {
          m.push(t);
        }
      } else {
        const t = (function (t) {
          if (!t || 1 !== t.length) {
            return null;
          }
          const e = t[0],
            n = V(e.left),
            r = V(e.right);
          let o, s;
          if (1 === n.length && 0 === r.length) {
            ((o = n[0]), (s = e.right));
          } else {
            if (1 !== r.length || 0 !== n.length) {
              return null;
            }
            ((o = r[0]), (s = e.left));
          }
          const i = o.args;
          if (i.length < 1 || i.length > 2) {
            return null;
          }
          const u = l(i[0]),
            c = 2 === i.length ? l(i[1]) : "10",
            a = l(s);
          return [
            k([
              "由 log(x,y) = z ⟹ x = y^z，原方程化为 " +
                u +
                " = " +
                c +
                "^(" +
                a +
                ")",
              "From log(x,y) = z ⟹ x = y^z, the equation becomes " +
                u +
                " = " +
                c +
                "^(" +
                a +
                ")",
              "由 log(x,y)=z ⟹ x=y^z，化为 (Then) " +
                u +
                " = " +
                c +
                "^(" +
                a +
                ")",
            ]),
          ];
        })(U);
        if (t) {
          for (const e of t) {
            m.push(e);
          }
        }
        U &&
          U.length &&
          m.push(
            a.shift +
              U.map(
                (t) => "(" + l(t.left) + ") - (" + l(t.right) + ") = 0",
              ).join(" ; "),
          );
        const e = g(h);
        e.length &&
          m.push(
            ("equationSystem" === o ? a.elim : a.solveR) +
              e.map((t) => t.name + " = " + t.raw).join(" , "),
          );
      }
      const r = (function (t) {
        const e = [];
        let n = {};
        for (const r of t) {
          const t = p(r.name);
          (Object.prototype.hasOwnProperty.call(n, t) && (e.push(n), (n = {})),
            (n[t] = r.num));
        }
        return (Object.keys(n).length && e.push(n), e);
      })(g(h).filter((t) => Number.isFinite(t.num)));
      if (!e && !n && U && U.length && r.length && r.length <= 4) {
        const e = U.length > 1;
        for (const n of r) {
          const r = Object.keys(n)
            .map((t) => t + " = " + s(n[t]))
            .join(" , ");
          for (const o of U) {
            const s = b(o, n, i);
            if ((s && m.push(S(r, s, e, o, n, i)), !e && null == t)) {
              const t = T(o, n, i);
              t && m.push(t);
            }
          }
        }
      }
    } else if ("inequality" === o || "ineqSystem" === o) {
      const t = z[0] || "x";
      if ("any" === r) {
        if (U && 1 === U.length) {
          const e = U[0];
          m.push(
            k([
              "移项，化为标准形式：记 f(" +
                t +
                ") = " +
                j(e) +
                "，则原不等式即 f(" +
                t +
                ") " +
                u(e.op) +
                " 0。",
              "Rearrange into standard form: let f(" +
                t +
                ") = " +
                j(e) +
                "; the inequality becomes f(" +
                t +
                ") " +
                u(e.op) +
                " 0.",
              "移项化为标准形式 (Standard form)：记 f(" +
                t +
                ") = " +
                j(e) +
                "，原不等式即 f(" +
                t +
                ") " +
                u(e.op) +
                " 0。",
            ]),
          );
        }
        if (gt && gt.complete && U && 1 === z.length) {
          const e = (function (t, e, n, r) {
            if (!n || !n.length) {
              return null;
            }
            const o = Math.max(
                1,
                0.5 * Math.abs(n[0]),
                0.5 * Math.abs(n[n.length - 1]),
              ),
              s = [n[0] - o];
            for (let t = 0; t < n.length; t++) {
              (s.push(n[t]), t + 1 < n.length && s.push((n[t] + n[t + 1]) / 2));
            }
            return (
              s.push(n[n.length - 1] + o),
              s.map((n) => {
                const o = {};
                return (
                  (o[e] = n),
                  t.every((t) => {
                    const e = b(t, o, r);
                    return e && e.ok;
                  })
                );
              })
            );
          })(U, z[0], gt.roots, i);
          if (e && e.every(Boolean)) {
            const e = gt.roots.map((e) => t + " = " + s(e)).join(" , ");
            m.push(
              k([
                (1 === U.length
                  ? "以方程 f(" + t + ") = 0 的根为分界点："
                  : "以各约束的临界点为分界点：") +
                  e +
                  "。",
                "Using the roots as boundaries: " + e + ".",
                "以根为分界点 (Boundaries)：" + e + "。",
              ]),
            );
            for (const t of d(U, z[0], gt.roots, a, i)) {
              m.push(t);
            }
          }
        }
        (m.push(
          k([
            "综上，无论 " +
              t +
              " 取何实数，代入后均成立，故原不等式（组）恒成立。",
            "In every part the condition holds, so it is true for all real values of " +
              t +
              ".",
            "综上 (All reals)：恒成立。",
          ]),
        ),
          m.push(
            k([
              "因此解为 " + h + "。",
              "Hence the solution is " + h + ".",
              "因此解为 (Solution)：" + h + "。",
            ]),
          ));
      } else {
        const t = y(h);
        if (1 === z.length && U && U.length && t.length) {
          if (et) {
            for (const t of et.lines) {
              m.push(t);
            }
          } else {
            for (const e of Z(U, z[0], t, h, a, i)) {
              m.push(e);
            }
          }
        } else if (U && U.length > 1) {
          const t = (function (t, e) {
            if (!t || t.length < 2) {
              return null;
            }
            const n = e.slice().sort();
            if (2 !== n.length || "x" !== n[0] || "y" !== n[1]) {
              return null;
            }
            const r = {
                "≤": "≥",
                "≥": "≤",
                "<": ">",
                ">": "<",
                "=": "=",
                "≠": "≠",
              },
              o = (t) =>
                "x^2+y^2" === t ||
                "y^2+x^2" === t ||
                "x²+y²" === t ||
                "y²+x²" === t,
              i = (t) => (/^-?\d+(?:\.\d+)?$/.test(t) ? Number(t) : null);
            let l = null;
            const c = {},
              a = [];
            for (const e of t) {
              const t = O(e.left),
                n = O(e.right),
                s = u(e.op),
                f = t + " " + s + " " + n;
              a.push(f);
              const h = i(t),
                p = i(n);
              if (o(t) && null !== p && p > 0 && ("≤" === s || "<" === s)) {
                if (l) {
                  return null;
                }
                l = {
                  c: p,
                  closed: "≤" === s,
                  text: f,
                };
                continue;
              }
              if (o(n) && null !== h && h > 0 && ("≥" === s || ">" === s)) {
                if (l) {
                  return null;
                }
                l = {
                  c: h,
                  closed: "≥" === s,
                  text: f,
                };
                continue;
              }
              let g = null,
                m = null;
              if (
                (("x" !== t && "y" !== t) || 0 !== p
                  ? ("x" !== n && "y" !== n) || 0 !== h || ((g = n), (m = r[s]))
                  : ((g = t), (m = s)),
                !g || ("≥" !== m && "≤" !== m && ">" !== m && "<" !== m))
              ) {
                return null;
              }
              if (c[g]) {
                return null;
              }
              c[g] = {
                axis: g,
                dir: m,
                strict: ">" === m || "<" === m,
                text: f,
              };
            }
            if (!l || !c.x || !c.y) {
              return null;
            }
            const f = "≥" === c.x.dir || ">" === c.x.dir,
              h = "≥" === c.y.dir || ">" === c.y.dir,
              p = Math.sqrt(l.c);
            return {
              circle: l,
              hp: c,
              texts: a,
              quadrant: f ? (h ? 1 : 4) : h ? 2 : 3,
              radiusText: Number.isInteger(p) ? String(p) : "√" + s(l.c),
              unit: 1 === l.c,
              strictAxes: c.x.strict || c.y.strict,
            };
          })(U, z);
          if (t) {
            for (const e of (function (t, e) {
              const n = t.circle.text,
                r = t.hp.x.text,
                o = t.hp.y.text,
                s = t.radiusText,
                i = A(t),
                u = "{(x,y) | " + t.texts.join(" , ") + "}",
                l = R(e),
                c = t.circle.closed
                  ? [
                      "（包括边界）",
                      " (including the boundary)",
                      "（含边界 / incl. boundary）",
                    ]
                  : [
                      "（不包括边界）",
                      " (excluding the boundary)",
                      "（不含边界 / excl. boundary）",
                    ],
                a = t.strictAxes
                  ? [
                      "（不包括坐标轴）",
                      " (excluding the axes)",
                      "（不含坐标轴 / excl. axes）",
                    ]
                  : 1 === t.quadrant
                    ? [
                        "（包括坐标轴正半轴）",
                        " (including the positive axes)",
                        "（含坐标轴正半轴 / incl. positive axes）",
                      ]
                    : [
                        "（包括坐标轴）",
                        " (including the axes)",
                        "（含坐标轴 / incl. axes）",
                      ],
                f = (t) => {
                  const e = (function (t) {
                    return "x" === t.axis
                      ? "≥" === t.dir
                        ? [
                            "y 轴右侧或 y 轴上",
                            "on or to the right of the y-axis",
                            "y 轴右侧或轴上 (right of / on y-axis)",
                          ]
                        : ">" === t.dir
                          ? [
                              "y 轴右侧（不含 y 轴）",
                              "strictly to the right of the y-axis",
                              "y 轴右侧、不含 y 轴 (right of y-axis)",
                            ]
                          : "≤" === t.dir
                            ? [
                                "y 轴左侧或 y 轴上",
                                "on or to the left of the y-axis",
                                "y 轴左侧或轴上 (left of / on y-axis)",
                              ]
                            : [
                                "y 轴左侧（不含 y 轴）",
                                "strictly to the left of the y-axis",
                                "y 轴左侧、不含 y 轴 (left of y-axis)",
                              ]
                      : "≥" === t.dir
                        ? [
                            "x 轴上方或 x 轴上",
                            "on or above the x-axis",
                            "x 轴上方或轴上 (above / on x-axis)",
                          ]
                        : ">" === t.dir
                          ? [
                              "x 轴上方（不含 x 轴）",
                              "strictly above the x-axis",
                              "x 轴上方、不含 x 轴 (above x-axis)",
                            ]
                          : "≤" === t.dir
                            ? [
                                "x 轴下方或 x 轴上",
                                "on or below the x-axis",
                                "x 轴下方或轴上 (below / on x-axis)",
                              ]
                            : [
                                "x 轴下方（不含 x 轴）",
                                "strictly below the x-axis",
                                "x 轴下方、不含 x 轴 (below x-axis)",
                              ];
                  })(t);
                  return k([
                    "由不等式 " + t.text + " 可知，点 (x,y) 在 " + e[0] + "。",
                    "From " + t.text + ", the point (x,y) lies " + e[1] + ".",
                    "由不等式 " +
                      t.text +
                      " 可知 (From " +
                      t.text +
                      ")：点 (x,y) 在 " +
                      e[2] +
                      "。",
                  ]);
                };
              return [
                k(
                  t.circle.closed
                    ? [
                        "由不等式 " +
                          n +
                          " 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 " +
                          s +
                          " 的圆内或圆上。",
                        "From " +
                          n +
                          " and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies inside or on the circle centered at (0,0) with radius " +
                          s +
                          ".",
                        "由不等式 " +
                          n +
                          " 及圆的定义 (Definition of circle)：点 (x,y) 在半径 " +
                          s +
                          " 的圆内或圆上 (inside or on)。",
                      ]
                    : [
                        "由不等式 " +
                          n +
                          " 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 " +
                          s +
                          " 的圆内（不含圆周）。",
                        "From " +
                          n +
                          " and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies strictly inside the circle centered at (0,0) with radius " +
                          s +
                          ".",
                        "由不等式 " +
                          n +
                          " 及圆的定义 (Definition of circle)：点 (x,y) 在半径 " +
                          s +
                          " 的圆内、不含圆周 (strictly inside)。",
                      ],
                ),
                f(t.hp.x),
                f(t.hp.y),
                k([
                  "因此，同时满足 " +
                    r +
                    " 和 " +
                    o +
                    " 的点在" +
                    F[t.quadrant][0] +
                    a[0] +
                    "。",
                  "Therefore, points satisfying both " +
                    r +
                    " and " +
                    o +
                    " lie in " +
                    F[t.quadrant][1] +
                    a[1] +
                    ".",
                  "因此 (Therefore)：同时满足 " +
                    r +
                    " 和 " +
                    o +
                    " 的点在" +
                    F[t.quadrant][0] +
                    " (" +
                    F[t.quadrant][1] +
                    ")" +
                    a[2] +
                    "。",
                ]),
                k([
                  "再与 " + n + " 取交集，得不等式组的解为：" + u,
                  "Intersecting with " + n + " gives the solution: " + u,
                  "再与 " + n + " 取交集 (Intersect)，得解 (solution)：" + u,
                ]),
                k([
                  "即" + i[0] + c[0] + "。",
                  "That is, " + i[1] + c[1] + ".",
                  "即 (That is)：" + i[0] + c[2] + "。",
                ]),
                k([
                  "其范围可表示为：" + l,
                  "Its range can be written as: " + l,
                  "其范围可表示为 (Range)：" + l,
                ]),
              ];
            })(t, h)) {
              m.push(e);
            }
            N = (function (t, e) {
              const n = A(t),
                r = R(e);
              return k([
                "原不等式组的解为" +
                  n[0] +
                  (t.circle.closed ? "（含边界）" : "（不含边界）") +
                  "，即 " +
                  r +
                  "。",
                "The solution is " +
                  n[1] +
                  (t.circle.closed
                    ? " (including the boundary)"
                    : " (excluding the boundary)") +
                  ", namely " +
                  r +
                  ".",
                "原不等式组的解为 (Solution)：" +
                  n[0] +
                  (t.circle.closed ? "（含边界）" : "（不含边界）") +
                  "，即 " +
                  r +
                  "。",
              ]);
            })(t, h);
          } else {
            for (const t of (function (t, e, n) {
              const r = t.map(
                  (t) => O(t.left) + " " + u(t.op) + " " + O(t.right),
                ),
                o = e.length ? e.join(",") : "x,y",
                s = "{(" + o + ") | " + r.join(" , ") + "}",
                i = R(n),
                l = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
                c = [
                  k([
                    "解此不等式组，(" +
                      o +
                      ") 须同时满足下列 " +
                      t.length +
                      " 个约束：",
                    "To solve the system, (" +
                      o +
                      ") must satisfy all " +
                      t.length +
                      " constraints below:",
                    "解此不等式组 (System)：(" + o + ") 须同时满足下列约束。",
                  ]),
                ];
              return (
                r.forEach((e, n) => {
                  const r = t[n],
                    o = {
                      "≤": ["不超过", "is at most"],
                      "≥": ["不小于", "is at least"],
                      "<": ["小于", "is less than"],
                      ">": ["大于", "is greater than"],
                      "=": ["等于", "equals"],
                      "≠": ["不等于", "is not equal to"],
                    }[u(r.op)] || ["满足", "satisfies"],
                    s = O(r.left),
                    i = O(r.right),
                    a = l[n] || n + 1 + ".";
                  c.push(
                    k([
                      "由不等式 " +
                        a +
                        " " +
                        e +
                        " 可知：" +
                        s +
                        " " +
                        o[0] +
                        " " +
                        i +
                        "。",
                      "From " +
                        a +
                        " " +
                        e +
                        ": " +
                        s +
                        " " +
                        o[1] +
                        " " +
                        i +
                        ".",
                      "由不等式 " +
                        a +
                        " " +
                        e +
                        " 可知 (From)：" +
                        s +
                        " " +
                        o[0] +
                        " " +
                        i +
                        "。",
                    ]),
                  );
                }),
                c.push(
                  k([
                    "同时满足上述各约束，取它们对应区域的交集，得解：" + s,
                    "Satisfying all constraints at once means taking their intersection; the solution is: " +
                      s,
                    "取各约束的交集 (Intersect)，得解 (solution)：" + s,
                  ]),
                ),
                c.push(
                  k([
                    "即各约束的公共部分，其范围可表示为：" + i,
                    "That is the common part of all constraints; its range can be written as: " +
                      i,
                    "即公共部分 (Common part)，其范围可表示为 (Range)：" + i,
                  ]),
                ),
                c
              );
            })(U, z, h)) {
              m.push(t);
            }
          }
        } else {
          (U &&
            U.length &&
            m.push(
              k([
                "原不等式（组）的约束条件为：" + U.map(Y).join(" ; "),
                "The constraints are: " + U.map(Y).join(" ; "),
                "约束条件 (Constraints)：" + U.map(Y).join(" ; "),
              ]),
            ),
            m.push(a.union + h));
        }
      }
    } else if ("error" === o) {
      const t = I
        ? (function (t, e) {
            for (const n of V(t)) {
              const t = n.args;
              if (!t.length) {
                continue;
              }
              const r = L(t[0], e),
                o = t.length >= 2 ? L(t[1], e) : 10;
              if (Number.isFinite(r) && Number.isFinite(o)) {
                if (r <= 0) {
                  return "arg";
                }
                if (o <= 0) {
                  return "base";
                }
                if (Math.abs(o - 1) < 1e-12) {
                  return "base1";
                }
              }
            }
            return null;
          })(I, i)
        : null;
      ("arg" === t
        ? m.push(
            k([
              "∵ 对数 log(x,y) 要求真数 x > 0，此处真数不大于 0",
              "Since log(x,y) requires argument x > 0, but the argument here is not positive",
              "∵ 真数须 > 0 (Argument must be > 0)",
            ]),
          )
        : "base" === t
          ? m.push(
              k([
                "∵ 对数 log(x,y) 要求底数 y > 0，此处底数不大于 0",
                "Since log(x,y) requires base y > 0, but the base here is not positive",
                "∵ 底数须 > 0 (Base must be > 0)",
              ]),
            )
          : "base1" === t &&
            m.push(
              k([
                "∵ 对数 log(x,y) 要求底数 y ≠ 1，此处底数等于 1",
                "Since log(x,y) requires base y ≠ 1, but the base here equals 1",
                "∵ 底数须 ≠ 1 (Base must not be 1)",
              ]),
            ),
        m.push(a.undef));
    }
    const mt = E(o, r, h, q);
    return (
      mt && m.push(mt),
      m.push(a.answer + (N || X(o, r, h, q))),
      m.join("\n")
    );
  }
  function tt(t, n, r, o) {
    const s = String(null == t ? "" : t).trim(),
      i = String(null == n ? "" : n).trim(),
      u = (function (t, e, n) {
        return "error" === n
          ? "error"
          : "empty" === n || "any" === n || "interval" === n
            ? N(t)
              ? "ineqSystem"
              : "inequality"
            : "polynomial" === n
              ? "polynomial"
              : "boolean" === n
                ? "comparison"
                : /[<><≤≥≦≧＜＞≠]/.test(t) || /(?:<=|>=|!=)/.test(t)
                  ? N(t)
                    ? "ineqSystem"
                    : "inequality"
                  : "solution" === n || /[=＝]/.test(t)
                    ? -1 !== String(e).indexOf("kπ")
                      ? "trigEquation"
                      : N(t)
                        ? "equationSystem"
                        : "equation"
                    : "arithmetic";
      })(s, i, r),
      l = e("题目：", "Problem: ", "题目 (Problem)：") + s;
    let c;
    try {
      c = Y(s, i, r, u, o);
    } catch (t) {
      if ("empty" === r) {
        c = H(i, "x", u, r, null).join("\n");
      } else {
        const t = E(u, r, i, null) || "∴ " + i;
        c =
          e("解：", "Solution: ", "解 (Solution)：") +
          s +
          "\n" +
          t +
          "\n" +
          e("答：", "Answer: ", "答 (Answer)：") +
          X(u, r, i, null);
      }
    }
    return l + "\n" + c;
  }
  function et(t) {
    const e = String(null == t ? "" : t).trim();
    if (-1 === e.indexOf("π")) {
      return null;
    }
    if (
      !(function (t) {
        let e = 0,
          n = !1,
          r = !1;
        for (let o = 0; o < t.length; o++) {
          const s = t[o];
          if ("(" !== s && "[" !== s && "{" !== s) {
            if (")" !== s && "]" !== s && "}" !== s) {
              if ("^" !== s) {
                if (!/[ \t]/.test(s)) {
                  if (("+" === s || "-" === s) && 0 === e && !n && r) {
                    return !0;
                  }
                  ((n = !1), (r = /[0-9a-zA-Zπ∞?]/.test(s)));
                }
              } else {
                ((n = !0), (r = !1));
              }
            } else {
              (e--, (r = !0));
            }
          } else {
            (e++, (r = !1));
          }
        }
        return !1;
      })(e)
    ) {
      return null;
    }
    const n = a(e);
    if (!Number.isFinite(n)) {
      return null;
    }
    const r = (function (t) {
      if (!Number.isFinite(t)) {
        return s(t);
      }
      const e = Math.abs(t);
      if (0 !== e && (e >= 1e8 || e < 1e-6)) {
        let e = t.toExponential(10);
        const n = /^(-?)(\d+)\.(\d+)e([+-])(\d+)$/.exec(e);
        if (n) {
          const t = (n[2] + n[3]).replace(/0+$/, ""),
            e = t.length > 11 ? t.slice(0, 11) : t,
            r = e[0] + (e.length > 1 ? "." + e.slice(1) : ""),
            o = parseInt(n[5], 10) * ("-" === n[4] ? -1 : 1);
          return n[1] + r + "×10^" + o;
        }
        return e;
      }
      return String(pt(t));
    })(n);
    if (r === e) {
      return null;
    }
    const o = String(Math.PI);
    return {
      symbol: e,
      numeric: r,
      subLines:
        k([
          "原式已为最简整式。代入 π≈" + o + "，得：",
          "The expression is already simplest. Substituting π≈" +
            o +
            ", we get:",
          "原式已为最简整式。代入 π≈" + o + "，得 (Substitute)：",
        ]) +
        "\n= " +
        r,
    };
  }
  function nt(t) {
    return /^(?:[?]|[a-df-zA-Z])$/.test(String(null == t ? "" : t).trim());
  }
  function rt(t) {
    const e = String(null == t ? "" : t).trim();
    return "*" === e || "all" === e.toLowerCase() || "全部" === e;
  }
  function ot(t) {
    let e = "",
      n = 0;
    for (; n < t.length;) {
      if (t.startsWith("sqrt(", n)) {
        ((e += "√("), (n += 5));
      } else {
        if (t.startsWith("abs(", n)) {
          let r = 1,
            o = n + 4;
          for (; o < t.length && r > 0;) {
            ("(" === t[o] ? r++ : ")" === t[o] && r--, o++);
          }
          if (0 === r) {
            ((e += "|" + ot(t.slice(n + 4, o - 1)) + "|"), (n = o));
            continue;
          }
        }
        ((e += t[n]), n++);
      }
    }
    return e;
  }
  const st = new Set([
    "∅",
    "{}",
    "ø",
    "无解",
    "无实数解",
    "空集",
    "恒假",
    "no solution",
    "no real solution",
    "empty set",
  ]);
  function it(t) {
    return (function (t) {
      const e = (t) => !!t && /[0-9a-zA-Zπ∞?.)]/.test(t);
      let n = t;
      if (t.indexOf("|") >= 0) {
        const r = [];
        let o = 0,
          s = "";
        for (let n = 0; n < t.length; n++) {
          const i = t[n];
          "|" !== i
            ? (r.push(i), /\s/.test(i) || (s = i))
            : (o > 0 && e(s) ? (r.push(")"), o--) : (r.push("abs("), o++),
              (s = i));
        }
        if (0 !== o) {
          return t;
        }
        n = r.join("");
      }
      if (n.indexOf("√") < 0) {
        return n;
      }
      const r = [];
      for (let t = 0; t < n.length; t++) {
        if ("√" !== n[t]) {
          r.push(n[t]);
          continue;
        }
        let e = t + 1;
        for (; e < n.length && /\s/.test(n[e]);) {
          e++;
        }
        if ("(" === n[e]) {
          r.push("sqrt");
          continue;
        }
        if (e >= n.length) {
          r.push("sqrt");
          continue;
        }
        let o = e;
        if ((("-" !== n[o] && "+" !== n[o]) || o++, "(" === n[o])) {
          let t = 0;
          for (; o < n.length;) {
            if ("(" === n[o]) {
              t++;
            } else if (")" === n[o]) {
              if ((t--, o++, 0 === t)) {
                break;
              }
              continue;
            }
            o++;
          }
        } else if (/[0-9.]/.test(n[o] || "")) {
          for (; o < n.length && /[0-9.]/.test(n[o]);) {
            o++;
          }
          if (
            ("e" === n[o] || "E" === n[o]) &&
            /[0-9+\-]/.test(n[o + 1] || "")
          ) {
            for (o += 2; o < n.length && /[0-9]/.test(n[o]);) {
              o++;
            }
          }
        } else {
          for (; o < n.length && /[a-zA-Zπ∞]/.test(n[o]);) {
            o++;
          }
          if ("(" === n[o]) {
            let t = 0;
            for (; o < n.length;) {
              if ("(" === n[o]) {
                t++;
              } else if (")" === n[o]) {
                if ((t--, o++, 0 === t)) {
                  break;
                }
                continue;
              }
              o++;
            }
          }
        }
        o > e
          ? (r.push("sqrt(" + n.slice(e, o) + ")"), (t = o - 1))
          : r.push("sqrt");
      }
      return r.join("");
    })(
      (function (t) {
        return t
          .replace(/(\d+(?:\.\d+)?)\s*°/g, "($1*π/180)")
          .replace(/(\d+(?:\.\d+)?)\s*deg\b/gi, "($1*π/180)");
      })(String(t))
        .replace(/[\(（［【｛\[{]/g, "(")
        .replace(/[\)）］】｝\]\}]/g, ")")
        .replace(/[×]/g, "*")
        .replace(/[÷]/g, "/")
        .replace(/[＋]/g, "+")
        .replace(/[−–—]/g, "-")
        .replace(/[＝]/g, "=")
        .replace(/[？]/g, "?")
        .replace(/[＜]/g, "<")
        .replace(/[＞]/g, ">")
        .replace(/[≤≦]/g, "<=")
        .replace(/[≥≧]/g, ">=")
        .replace(/[≠]/g, "!=")
        .replace(/[＾]/g, "^")
        .replace(/[０-９]/g, (t) =>
          String.fromCharCode(t.charCodeAt(0) - 65248),
        )
        .replace(/[｜∣]/g, "|"),
    );
  }
  function ut(t) {
    return (
      !!Object.prototype.hasOwnProperty.call(ft, t) ||
      (t.length > 1 && Object.prototype.hasOwnProperty.call(at, t))
    );
  }
  function lt(t) {
    const e = [],
      n = t.length;
    let r = 0;
    for (; r < n;) {
      const o = t[r];
      if (" " !== o && "\t" !== o && "\n" !== o && "\r" !== o && "\f" !== o) {
        if ((o >= "0" && o <= "9") || "." === o) {
          let o = r;
          for (; o < n && ((t[o] >= "0" && t[o] <= "9") || "." === t[o]);) {
            o++;
          }
          if (o < n && ("e" === t[o] || "E" === t[o])) {
            let e = o + 1;
            if (
              (e < n && ("+" === t[e] || "-" === t[e]) && e++,
              e < n && t[e] >= "0" && t[e] <= "9")
            ) {
              for (e++; e < n && t[e] >= "0" && t[e] <= "9";) {
                e++;
              }
              o = e;
            }
          }
          const s = t.slice(r, o),
            i = Number(s);
          if (!isFinite(i)) {
            throw new Error("bad number: " + s);
          }
          (e.push({
            t: "num",
            v: i,
          }),
            (r = o));
          continue;
        }
        if (
          "(" !== o &&
          ")" !== o &&
          "+" !== o &&
          "-" !== o &&
          "*" !== o &&
          "/" !== o &&
          "^" !== o &&
          "=" !== o &&
          "?" !== o &&
          "," !== o
        ) {
          if ("<" !== o && ">" !== o) {
            if ("!" === o) {
              if ("=" === t[r + 1]) {
                (e.push({
                  t: "!=",
                }),
                  (r += 2));
                continue;
              }
              throw new Error("unexpected character: !");
            }
            if (
              (o >= "a" && o <= "z") ||
              (o >= "A" && o <= "Z") ||
              "π" === o ||
              "∞" === o
            ) {
              let o = r;
              for (
                ;
                o < n &&
                ((t[o] >= "a" && t[o] <= "z") ||
                  (t[o] >= "A" && t[o] <= "Z") ||
                  "π" === t[o] ||
                  "∞" === t[o]);
              ) {
                o++;
              }
              const s = t.slice(r, o);
              if (ut(s)) {
                e.push({
                  t: "id",
                  v: s,
                });
              } else {
                for (const t of s) {
                  e.push({
                    t: "id",
                    v: t,
                  });
                }
              }
              r = o;
              continue;
            }
            throw new Error("unexpected character: " + o);
          }
          if ("=" === t[r + 1]) {
            (e.push({
              t: o + "=",
            }),
              (r += 2));
            continue;
          }
          (e.push({
            t: o,
          }),
            r++);
        } else {
          (e.push({
            t: o,
          }),
            r++);
        }
      } else {
        r++;
      }
    }
    return (function (t) {
      const e = (t) =>
          !!t && ("num" === t.t || "id" === t.t || ")" === t.t || "?" === t.t),
        n = (t) =>
          !!t && ("num" === t.t || "id" === t.t || "(" === t.t || "?" === t.t),
        r = [];
      for (let o = 0; o < t.length; o++) {
        const s = o > 0 ? t[o - 1] : null,
          i = t[o];
        if (s && e(s) && n(i)) {
          ("id" === s.t &&
            "(" === i.t &&
            Object.prototype.hasOwnProperty.call(ft, s.v)) ||
            r.push({
              t: "*",
            });
        }
        r.push(i);
      }
      return r;
    })(e);
  }
  function ct(t) {
    const e = [];
    for (let n = 0; n < t.length; n++) {
      const r = t[n],
        o = ["<", ">", "<=", ">=", "!="];
      "-" === r.t &&
      (0 === n ||
        o.includes(t[n - 1].t) ||
        ["+", "-", "*", "/", "(", "^", ",", "="].includes(t[n - 1].t))
        ? e.push({
            t: "u-",
          })
        : e.push(r);
    }
    return e;
  }
  const at = {
      π: Math.PI,
      pi: Math.PI,
      e: Math.E,
      "∞": 1 / 0,
      inf: 1 / 0,
    },
    ft = {
      sqrt: (t) =>
        !Array.isArray(t) || 1 !== t.length || Number.isNaN(t[0])
          ? NaN
          : Math.sqrt(t[0]),
      abs: (t) =>
        !Array.isArray(t) || 1 !== t.length || Number.isNaN(t[0])
          ? NaN
          : Math.abs(t[0]),
      sin: (t) => {
        if (!Array.isArray(t) || 1 !== t.length || !Number.isFinite(t[0])) {
          return NaN;
        }
        const e = Math.sin(t[0]);
        return Number.isFinite(e) ? e : NaN;
      },
      cos: (t) => {
        if (!Array.isArray(t) || 1 !== t.length || !Number.isFinite(t[0])) {
          return NaN;
        }
        const e = Math.cos(t[0]);
        return Number.isFinite(e) ? e : NaN;
      },
      tan: (t) => {
        if (!Array.isArray(t) || 1 !== t.length || !Number.isFinite(t[0])) {
          return NaN;
        }
        if (Math.abs(Math.cos(t[0])) < 1e-12) {
          return NaN;
        }
        const e = Math.tan(t[0]);
        return Number.isFinite(e) ? e : NaN;
      },
      log: (t) => {
        if (!Array.isArray(t) || t.length < 1 || t.length > 2) {
          return NaN;
        }
        const e = t[0],
          n = 2 === t.length ? t[1] : 10;
        if (!Number.isFinite(e) || !Number.isFinite(n)) {
          return NaN;
        }
        if (e <= 0 || n <= 0 || Math.abs(n - 1) < 1e-12) {
          return NaN;
        }
        const r = Math.log(e) / Math.log(n);
        return Number.isFinite(r) ? r : NaN;
      },
    };
  function ht(t, e) {
    let n = 0;
    const r = () => t[n],
      o = () => t[n++];
    function s() {
      let t = i();
      for (; r() && ("+" === r().t || "-" === r().t);) {
        const e = o().t,
          n = i();
        t = "+" === e ? t + n : t - n;
      }
      return t;
    }
    function i() {
      let t = u();
      for (; r() && ("*" === r().t || "/" === r().t);) {
        const e = o().t,
          n = u();
        if ("*" === e) {
          t *= n;
        } else {
          if (0 === n) {
            return NaN;
          }
          t /= n;
        }
      }
      return t;
    }
    function u() {
      const t = r();
      if (!t) {
        throw new Error("unexpected end of expression");
      }
      return "u-" === t.t
        ? (o(), -u())
        : "+" === t.t
          ? (o(), u())
          : (function () {
              const t = (function () {
                const t = r();
                if (!t) {
                  throw new Error("unexpected end of expression");
                }
                if ("(" === t.t) {
                  o();
                  const t = s(),
                    e = o();
                  if (!e || ")" !== e.t) {
                    throw new Error("missing right parenthesis");
                  }
                  return t;
                }
                if ("id" === t.t) {
                  const t = o().v,
                    n = r();
                  if (n && "(" === n.t) {
                    o();
                    const e = [s()];
                    for (; r() && "," === r().t;) {
                      (o(), e.push(s()));
                    }
                    const n = o();
                    if (!n || ")" !== n.t) {
                      throw new Error("missing ) in " + t);
                    }
                    const i = ft[t];
                    if (!i) {
                      throw new Error("unknown function: " + t);
                    }
                    return i(e);
                  }
                  if (Object.prototype.hasOwnProperty.call(at, t)) {
                    return at[t];
                  }
                  if (
                    e &&
                    e.unknowns &&
                    Object.prototype.hasOwnProperty.call(e.unknowns, t)
                  ) {
                    return Number(e.unknowns[t]);
                  }
                  throw new Error("unknown identifier: " + t);
                }
                if ("num" === t.t) {
                  return (o(), t.v);
                }
                throw new Error("unexpected token");
              })();
              if (r() && "^" === r().t) {
                return (o(), Math.pow(t, u()));
              }
              return t;
            })();
    }
    if (0 === t.length) {
      throw new Error("empty expression");
    }
    const l = s();
    if (n < t.length) {
      throw new Error("trailing tokens");
    }
    return l;
  }
  function pt(t) {
    return Number.isFinite(t) && !Number.isInteger(t)
      ? Math.round(1e12 * t) / 1e12
      : t;
  }
  function gt(t, e) {
    return t === e || Math.abs(t - e) < 1e-9;
  }
  function mt(t, e) {
    return (
      !Object.prototype.hasOwnProperty.call(ft, t) &&
      !Object.prototype.hasOwnProperty.call(at, t) &&
      !(e && e.unknowns && Object.prototype.hasOwnProperty.call(e.unknowns, t))
    );
  }
  function bt(t) {
    const e = ["<", ">", "<=", ">=", "!=", "="],
      n = [];
    let r = 0,
      o = [];
    for (const e of t) {
      ("(" === e.t ? r++ : ")" === e.t && r--,
        "," === e.t && 0 === r ? (n.push(o), (o = [])) : o.push(e));
    }
    n.push(o);
    const s = [];
    for (const t of n) {
      const n = [];
      let r = 0;
      for (let o = 0; o < t.length; o++) {
        const s = t[o];
        "(" === s.t
          ? r++
          : ")" === s.t
            ? r--
            : 0 === r &&
              e.includes(s.t) &&
              n.push({
                idx: o,
                op: s.t,
              });
      }
      if (0 === n.length) {
        return null;
      }
      const o = [];
      let i = 0;
      for (const e of n) {
        (o.push(t.slice(i, e.idx)), (i = e.idx + 1));
      }
      o.push(t.slice(i));
      for (let t = 0; t < n.length; t++) {
        s.push({
          left: o[t],
          right: o[t + 1],
          op: n[t].op,
        });
      }
    }
    return s;
  }
  function yt(t, e) {
    const n = [],
      r = new Set(),
      o = (t) => {
        r.has(t) || (r.add(t), n.push(t));
      };
    for (const n of t) {
      for (const t of n.left.concat(n.right)) {
        "?" === t.t ? o("?") : "id" === t.t && mt(t.v, e) && o(t.v);
      }
    }
    return n;
  }
  function dt(t) {
    return {
      terms: [
        {
          c: t,
          v: {},
        },
      ],
    };
  }
  function Nt(t) {
    const e = {};
    return (
      (e[t] = 1),
      {
        terms: [
          {
            c: 1,
            v: e,
          },
        ],
      }
    );
  }
  function xt(t) {
    return t.terms.every((t) => 0 === Object.keys(t.v).length);
  }
  function Mt(t) {
    return t.terms.reduce((t, e) => t + e.c, 0);
  }
  function vt(t) {
    let e = 0;
    for (const n in t) {
      e += t[n];
    }
    return e;
  }
  function kt(t) {
    const e = Object.keys(t).sort();
    return 0 === e.length
      ? ""
      : e.map((e) => e + (1 === t[e] ? "" : "^" + t[e])).join("*");
  }
  function Et(t, e) {
    const n = {};
    for (const e in t) {
      n[e] = (n[e] || 0) + t[e];
    }
    for (const t in e) {
      n[t] = (n[t] || 0) + e[t];
    }
    return n;
  }
  function wt(t) {
    const e = new Map();
    for (const n of t) {
      if (0 === n.c) {
        continue;
      }
      const t = kt(n.v),
        r = e.get(t);
      void 0 === r
        ? e.set(t, {
            c: n.c,
            v: n.v,
          })
        : (r.c += n.c);
    }
    const n = [];
    for (const t of e.values()) {
      0 !== t.c && n.push(t);
    }
    return n;
  }
  function St(t, e) {
    return {
      terms: wt(t.terms.concat(e.terms)),
    };
  }
  function Tt(t) {
    return {
      terms: t.terms.map((t) => ({
        c: -t.c,
        v: t.v,
      })),
    };
  }
  function qt(t, e) {
    return St(t, Tt(e));
  }
  function Ot(t, e) {
    const n = [];
    for (const r of t.terms) {
      for (const t of e.terms) {
        n.push({
          c: r.c * t.c,
          v: Et(r.v, t.v),
        });
      }
    }
    return {
      terms: wt(n),
    };
  }
  function Rt(t, e, n, r) {
    let o = 0;
    const s = () => t[o],
      i = () => t[o++];
    function u() {
      let t = l();
      for (; s() && ("+" === s().t || "-" === s().t);) {
        const e = i().t,
          n = l();
        t = "+" === e ? St(t, n) : qt(t, n);
      }
      return t;
    }
    function l() {
      let t = c();
      for (; s() && ("*" === s().t || "/" === s().t);) {
        const e = i().t,
          n = c();
        if ("*" === e) {
          t = Ot(t, n);
        } else {
          if (!xt(n)) {
            throw new Error("not a polynomial: divide by variable");
          }
          const e = Mt(n);
          if (0 === e) {
            throw new Error("divide by zero");
          }
          t = {
            terms: wt(
              t.terms.map((t) => ({
                c: t.c / e,
                v: t.v,
              })),
            ),
          };
        }
      }
      return t;
    }
    function c() {
      const t = s();
      if (!t) {
        throw new Error("unexpected end");
      }
      return "u-" === t.t
        ? (i(), Tt(c()))
        : "+" === t.t
          ? (i(), c())
          : (function () {
              const t = (function () {
                const t = s();
                if (!t) {
                  throw new Error("unexpected end");
                }
                if ("(" === t.t) {
                  i();
                  const t = u(),
                    e = i();
                  if (!e || ")" !== e.t) {
                    throw new Error("missing )");
                  }
                  return t;
                }
                if ("id" === t.t) {
                  const t = i().v,
                    o = s();
                  if (o && "(" === o.t) {
                    i();
                    const e = [u()];
                    for (; s() && "," === s().t;) {
                      (i(), e.push(u()));
                    }
                    const o = i();
                    if (!o || ")" !== o.t) {
                      throw new Error("missing ) in " + t);
                    }
                    const l = ft[t];
                    if (!l) {
                      throw new Error("unknown function: " + t);
                    }
                    if (e.every(xt)) {
                      return dt(l(e.map(Mt)));
                    }
                    if (r) {
                      return Nt(
                        t + "(" + e.map((t) => Ft(t, n)).join(",") + ")",
                      );
                    }
                    throw new Error("not a polynomial: function of variable");
                  }
                  return !n || ("π" !== t && "pi" !== t)
                    ? Object.prototype.hasOwnProperty.call(at, t)
                      ? dt(at[t])
                      : e &&
                          e.unknowns &&
                          Object.prototype.hasOwnProperty.call(e.unknowns, t)
                        ? dt(Number(e.unknowns[t]))
                        : Nt(t)
                    : Nt("π");
                }
                if ("num" === t.t) {
                  return (i(), dt(t.v));
                }
                throw new Error("unexpected token: " + t.t);
              })();
              if (s() && "^" === s().t) {
                i();
                const e = c();
                if (!xt(e) || !Number.isInteger(Mt(e)) || Mt(e) < 0) {
                  throw new Error("not a polynomial: non-integer power");
                }
                return (function (t, e) {
                  if (!Number.isInteger(e) || e < 0) {
                    throw new Error("non-integer power");
                  }
                  let n = dt(1);
                  for (let r = 0; r < e; r++) {
                    n = Ot(n, t);
                  }
                  return n;
                })(t, Mt(e));
              }
              return t;
            })();
    }
    if (0 === t.length) {
      throw new Error("empty expression");
    }
    return u();
  }
  function Ft(t, e) {
    let n = wt(t.terms);
    if (0 === n.length) {
      return "0";
    }
    n.sort((t, e) => {
      const n = vt(t.v),
        r = vt(e.v);
      if (n !== r) {
        return r - n;
      }
      const o = kt(t.v),
        s = kt(e.v);
      return o < s ? 1 : o > s ? -1 : 0;
    });
    const r = [];
    return (
      n.forEach((t, n) => {
        const o = t.c < 0,
          s = Math.abs(t.c),
          i = Object.keys(t.v).sort();
        let u;
        if (e && 1 === i.length && "π" === i[0] && 1 === t.v["π"]) {
          u = (function (t) {
            if (!Number.isFinite(t)) {
              return At(t) + "*π";
            }
            if (t < 1e-12) {
              return "0";
            }
            const e = he(t, 1e-8) || {
                p: Math.round(1e12 * t) / 1e12,
                q: 1,
              },
              { p: n, q: r } = e;
            return 1 === r
              ? 1 === n
                ? "π"
                : At(n) + "π"
              : 1 === n
                ? "π/" + r
                : n + "π/" + r;
          })(s);
        } else if (0 === i.length) {
          u = At(s);
        } else {
          const e = i
            .map((e) => e + (1 === t.v[e] ? "" : "^" + t.v[e]))
            .join("*");
          u = 1 === s ? e : At(s) + "*" + e;
        }
        const l = 0 === n ? (o ? "-" : "") : o ? " - " : " + ";
        r.push(l + u);
      }),
      r.join("")
    );
  }
  function At(t) {
    return Number.isFinite(t) ? String(pt(t)) : String(t);
  }
  function jt(t, e, n, r) {
    return ht(
      t.map((t) =>
        "?" === r
          ? "?" === t.t
            ? {
                t: "num",
                v: e,
              }
            : t
          : "id" === t.t && t.v === r
            ? {
                t: "num",
                v: e,
              }
            : t,
      ),
      n,
    );
  }
  function Pt(t, e) {
    let n = e;
    for (let e = 0; e < 300; e++) {
      const e = t(n);
      if (!Number.isFinite(e)) {
        return null;
      }
      if (Math.abs(e) < 1e-13) {
        return n;
      }
      const r = 1e-7,
        o = (t(n + r) - t(n - r)) / (2 * r);
      if (!Number.isFinite(o) || 0 === o) {
        return null;
      }
      if (((n -= e / o), !Number.isFinite(n))) {
        return null;
      }
    }
    const r = t(n);
    return null != r && Math.abs(r) < 1e-10 ? n : null;
  }
  function Bt(t) {
    const e = -1e6;
    let n = e,
      r = t(e);
    for (let o = 1; o <= 4e4; o++) {
      const s = e + (2e6 * o) / 4e4,
        i = t(s);
      if (Number.isFinite(i)) {
        if (Math.abs(i) < 1e-12) {
          return s;
        }
        if (Number.isFinite(r) && r * i < 0) {
          let e = n,
            o = s,
            u = r,
            l = i;
          for (let n = 0; n < 120; n++) {
            const n = (e + o) / 2,
              r = t(n);
            if (!Number.isFinite(r)) {
              break;
            }
            if (Math.abs(r) < 1e-12) {
              return n;
            }
            u * r < 0 ? ((o = n), (l = r)) : ((e = n), (u = r));
          }
          return (e + o) / 2;
        }
        ((n = s), (r = i));
      } else {
        ((n = s), (r = i));
      }
    }
    return null;
  }
  function Ut(t) {
    if (!Number.isFinite(t)) {
      return t;
    }
    if (Math.abs(t) < 1e-6) {
      return 0;
    }
    const e = Math.round(t);
    return Math.abs(t - e) < 1e-6 ? e : t;
  }
  function zt(t, e, n) {
    return ht(
      t.map((t) =>
        "?" === t.t
          ? Object.prototype.hasOwnProperty.call(e, "?")
            ? {
                t: "num",
                v: e["?"],
              }
            : t
          : "id" === t.t && Object.prototype.hasOwnProperty.call(e, t.v)
            ? {
                t: "num",
                v: e[t.v],
              }
            : t,
      ),
      n,
    );
  }
  function It(t, e, n, r) {
    const o = {};
    for (let t = 0; t < e.length; t++) {
      o[e[t]] = n[t];
    }
    const s = [];
    for (const e of t) {
      try {
        const t = zt(e.left, o, r),
          n = zt(e.right, o, r);
        if (!Number.isFinite(t) || !Number.isFinite(n)) {
          return null;
        }
        s.push(t - n);
      } catch (t) {
        return null;
      }
    }
    return s;
  }
  function Ct(t, e) {
    const n = e.length,
      r = t.map((t, n) => t.slice().concat(e[n]));
    for (let t = 0; t < n; t++) {
      let e = -1;
      for (let o = t; o < n; o++) {
        if (Math.abs(r[o][t]) > 1e-12) {
          e = o;
          break;
        }
      }
      if (e < 0) {
        return null;
      }
      const o = r[t];
      ((r[t] = r[e]), (r[e] = o));
      const s = r[t][t];
      for (let e = t; e <= n; e++) {
        r[t][e] /= s;
      }
      for (let e = 0; e < n; e++) {
        if (e === t) {
          continue;
        }
        const o = r[e][t];
        if (0 !== o) {
          for (let s = t; s <= n; s++) {
            r[e][s] -= o * r[t][s];
          }
        }
      }
    }
    return r.map((t) => t[n]);
  }
  function Vt(t, e, n, r) {
    let o = r.slice();
    const s = e.length,
      i = 1e-6;
    for (let r = 0; r < 300; r++) {
      const r = It(t, e, o, n);
      if (null == r) {
        return null;
      }
      let u = Math.sqrt(r.reduce((t, e) => t + e * e, 0));
      if (u < 1e-13) {
        return o;
      }
      const l = [];
      for (let u = 0; u < r.length; u++) {
        const r = [];
        for (let l = 0; l < s; l++) {
          const s = o.slice();
          s[l] += i;
          const c = o.slice();
          c[l] -= i;
          const a = It(t, e, s, n),
            f = It(t, e, c, n);
          if (null == a || null == f) {
            return null;
          }
          r.push((a[u] - f[u]) / (2 * i));
        }
        l.push(r);
      }
      const c = Ct(
        l,
        r.map((t) => -t),
      );
      if (null == c) {
        return null;
      }
      let a = 1,
        f = 0,
        h = o.map((t, e) => t + a * c[e]),
        p = It(t, e, h, n);
      for (
        ;
        null != p && Math.sqrt(p.reduce((t, e) => t + e * e, 0)) > u && f < 25;
      ) {
        ((a *= 0.5),
          (h = o.map((t, e) => t + a * c[e])),
          (p = It(t, e, h, n)),
          f++);
      }
      if (null == p || !h.every(Number.isFinite)) {
        return null;
      }
      o = h;
    }
    const u = It(t, e, o, n);
    return null != u && Math.sqrt(u.reduce((t, e) => t + e * e, 0)) < 1e-10
      ? o
      : null;
  }
  function Lt(t, e, n) {
    const r = (function (t) {
        const e = [-10, -1, -0.5, 0.5, 1, 10];
        if (t <= 3) {
          const n = [],
            r = (o) => {
              if (o.length !== t) {
                for (const t of e) {
                  r(o.concat(t));
                }
              } else {
                n.push(o.slice());
              }
            };
          return (r([]), n);
        }
        const n = [];
        for (let r = 0; r < 200; r++) {
          const r = [];
          for (let n = 0; n < t; n++) {
            r.push(e[Math.floor(Math.random() * e.length)]);
          }
          n.push(r);
        }
        return n;
      })(e.length),
      o = [];
    for (const s of r) {
      const r = Vt(t, e, n, s);
      if (null == r) {
        continue;
      }
      const i = It(t, e, r, n);
      null == i ||
        Math.sqrt(i.reduce((t, e) => t + e * e, 0)) >= 1e-6 ||
        o.some((t) => t.every((t, e) => Math.abs(t - r[e]) < 1e-6)) ||
        o.push(r);
    }
    return 0 === o.length
      ? null
      : o.map((t, n) =>
          (function (t, e, n) {
            return t.map((t, r) => t + (n || "") + "=" + pt(e[r])).join(",");
          })(e, t.map(Ut), o.length > 1 ? h(n + 1) : ""),
        );
  }
  function $t(t) {
    return t.some(
      (t) => "id" === t.t && ("sin" === t.v || "cos" === t.v || "tan" === t.v),
    );
  }
  function Zt(t, e, n, r) {
    const o = (o) => {
        try {
          const s = jt(t, o, n, r),
            i = jt(e, o, n, r);
          return Number.isFinite(s) && Number.isFinite(i) ? s - i : NaN;
        } catch (t) {
          return NaN;
        }
      },
      s = [],
      i = [
        -1e4, -100, -10, -1, -0.5, -0.1, 0.1, 0.5, 1, 1.2, 1.5, 2, 3, 5, 8, 10,
        100, 1e4,
      ];
    for (const t of i) {
      const e = Pt(o, t);
      null != e && s.push(e);
    }
    const u = Bt(o);
    null != u && s.push(u);
    const l = s.filter((t) => Number.isFinite(t) && Math.abs(o(t)) < 1e-6);
    if (0 === l.length) {
      return [];
    }
    const c = [];
    for (const t of l) {
      c.some((e) => Math.abs(e - t) < 1e-6) || c.push(t);
    }
    return (c.sort((t, e) => t - e), c);
  }
  function Xt(t) {
    return String(pt(Ut(t)));
  }
  function Ht(t, e, r, o, s) {
    if (t === -1 / 0 && e === 1 / 0) {
      return s + n;
    }
    if (t === -1 / 0) {
      return s + " " + (o ? "≤" : "<") + " " + Xt(e);
    }
    if (e === 1 / 0) {
      return s + " " + (r ? "≥" : ">") + " " + Xt(t);
    }
    const i = r ? "≤" : "<",
      u = o ? "≤" : "<";
    return Xt(t) + " " + i + " " + s + " " + u + " " + Xt(e);
  }
  function Dt(t, e) {
    const n = 1e-5;
    switch (t) {
      case ">":
        return e > n;

      case "<":
        return e < -n;

      case ">=":
        return e > -n;

      case "<=":
        return e < n;

      case "!=":
        return Math.abs(e) > n;

      case "=":
        return Math.abs(e) < n;

      default:
        return !1;
    }
  }
  function Gt(t, e, n) {
    for (const e of t) {
      if ($t(e.left) || $t(e.right)) {
        return null;
      }
    }
    const r = t.map((t) => (r) => {
        try {
          const o = jt(t.left, r, e, n),
            s = jt(t.right, r, e, n);
          return Number.isNaN(o) || Number.isNaN(s) ? NaN : o - s;
        } catch (t) {
          return NaN;
        }
      }),
      o = (e) => {
        for (let n = 0; n < t.length; n++) {
          if (!Dt(t[n].op, r[n](e))) {
            return !1;
          }
        }
        return !0;
      };
    let s = [];
    for (const r of t) {
      s = s.concat(Zt(r.left, r.right, e, n));
    }
    ((function (t) {
      for (const e of t) {
        for (const t of e.left.concat(e.right)) {
          if (
            "id" === t.t &&
            ("sqrt" === t.v || "abs" === t.v || "tan" === t.v)
          ) {
            return !0;
          }
          if ("/" === t.t) {
            return !0;
          }
        }
      }
      return !1;
    })(t) &&
      (s = s.concat(
        (function (t) {
          const e = [];
          for (let t = -500; t <= 500; t++) {
            e.push(20 * t);
          }
          for (let t = -500; t <= 500; t++) {
            e.push(0.02 * t);
          }
          e.sort((t, e) => t - e);
          const n = (e, n) => t[e](n),
            r = (t) => Number.isNaN(t),
            o = (e) => {
              for (let o = 0; o < t.length; o++) {
                if (r(n(o, e))) {
                  return !1;
                }
              }
              return !0;
            },
            s = [],
            i = (t) => {
              s.some((e) => Math.abs(e - t) < 1e-6) || s.push(t);
            };
          for (let t = 0; t < e.length - 1; t++) {
            const n = e[t],
              r = e[t + 1];
            if (r - n <= 0) {
              continue;
            }
            const s = o(n);
            if (s === o(r)) {
              continue;
            }
            let u = n,
              l = r;
            for (let t = 0; t < 80; t++) {
              const t = (u + l) / 2;
              if ((o(t) === s ? (u = t) : (l = t), l - u < 1e-12)) {
                break;
              }
            }
            i((u + l) / 2);
          }
          for (let o = 0; o < t.length; o++) {
            for (let t = 0; t < e.length - 1; t++) {
              const s = e[t],
                u = e[t + 1];
              if (u - s <= 0) {
                continue;
              }
              const l = n(o, s),
                c = n(o, u);
              if (r(l) || r(c)) {
                continue;
              }
              if (!Number.isFinite(l) || !Number.isFinite(c)) {
                continue;
              }
              if (!((l < 0 && c > 0) || (l > 0 && c < 0))) {
                continue;
              }
              let a = s,
                f = u;
              const h = l < 0;
              for (let t = 0; t < 80; t++) {
                const t = (a + f) / 2,
                  e = n(o, t);
                if (!r(e) && Number.isFinite(e)) {
                  if ((e < 0 === h ? (a = t) : (f = t), f - a < 1e-12)) {
                    break;
                  }
                } else {
                  f = t;
                }
              }
              i((a + f) / 2);
            }
          }
          return s;
        })(r),
      )),
      s.sort((t, e) => t - e));
    const i = [];
    for (const t of s) {
      const e = Ut(t);
      i.some((t) => Math.abs(t - e) < 1e-6) || i.push(e);
    }
    s = i;
    const u = [-1 / 0].concat(s).concat([1 / 0]),
      l = s.length + 1,
      c = [];
    for (let t = 0; t < l; t++) {
      const e = u[t],
        n = u[t + 1];
      let r;
      ((r =
        e === -1 / 0 && n === 1 / 0
          ? 0
          : e === -1 / 0
            ? n - 1
            : n === 1 / 0
              ? e + 1
              : (e + n) / 2),
        c.push(o(r)));
    }
    const a = new Array(u.length).fill(!1);
    for (let t = 1; t <= s.length; t++) {
      a[t] = o(s[t - 1]);
    }
    const f = [];
    let h = 0;
    for (; h < l;) {
      if (!c[h]) {
        h++;
        continue;
      }
      let t = h;
      for (; t + 1 < l && c[t + 1] && a[t + 1];) {
        t++;
      }
      const e = u[h],
        n = u[t + 1],
        r = h > 0 && a[h],
        o = t + 1 <= s.length && a[t + 1];
      (f.push({
        a: e,
        b: n,
        aIncl: r,
        bIncl: o,
      }),
        (h = t + 1));
    }
    const p = [];
    for (let t = 1; t <= s.length; t++) {
      !a[t] || c[t - 1] || c[t] || p.push(s[t - 1]);
    }
    const g = [];
    for (const t of f) {
      g.push({
        pos: t.a,
        str: Ht(t.a, t.b, t.aIncl, t.bIncl, n),
      });
    }
    for (const t of p) {
      g.push({
        pos: t,
        str: n + " = " + Xt(t),
      });
    }
    return (
      g.sort((t, e) => (t.pos < e.pos ? -1 : t.pos > e.pos ? 1 : 0)),
      0 === g.length ? "∅" : g.map((t) => t.str).join(" ∨ ")
    );
  }
  function _t(t, e) {
    return {
      terms: wt(
        t.terms.map((t) => ({
          c: t.c * e,
          v: t.v,
        })),
      ),
    };
  }
  function Kt(t, e) {
    const n = (function (t, e) {
      let n = 0;
      for (const r of t.terms) {
        let t = r.c;
        for (const n in r.v) {
          const o = e[n];
          if (!Number.isFinite(o)) {
            return NaN;
          }
          t *= Math.pow(o, r.v[n]);
        }
        n += t;
      }
      return n;
    })(t.p, e);
    if (!Number.isFinite(n)) {
      return NaN;
    }
    if ("poly" === t.k) {
      return n;
    }
    if (n < 0) {
      return NaN;
    }
    const r = Math.sqrt(n);
    return "sqrt" === t.k ? r : -r;
  }
  function Wt(t) {
    return "poly" === t.k ? t.p : null;
  }
  function Qt(t, e) {
    const n = [],
      r = [],
      o = [];
    for (const s of t.terms) {
      const t = s.v[e] || 0,
        i = {};
      for (const t in s.v) {
        t !== e && (i[t] = s.v[t]);
      }
      const u = {
        c: s.c,
        v: i,
      };
      if (0 === t) {
        n.push(u);
      } else if (1 === t) {
        r.push(u);
      } else {
        if (2 !== t) {
          return null;
        }
        o.push(u);
      }
    }
    const s = {
      terms: wt(n),
    };
    if (o.length) {
      if (r.length) {
        return null;
      }
      const t = {
        terms: wt(o),
      };
      if (!xt(t)) {
        return null;
      }
      const e = Mt(t);
      return e > 0
        ? {
            deg: 2,
            a: e,
            C: s,
          }
        : null;
    }
    if (r.length) {
      const t = {
        terms: wt(r),
      };
      if (!xt(t)) {
        return null;
      }
      const e = Mt(t);
      return 0 === e
        ? {
            deg: 0,
            a: 0,
            C: s,
          }
        : {
            deg: 1,
            a: e,
            C: s,
          };
    }
    return {
      deg: 0,
      a: 0,
      C: s,
    };
  }
  function Jt(t, e) {
    const n = [],
      r = [];
    for (const o of t) {
      const t = Qt(o.P, e);
      if (!t || 0 === t.deg) {
        if (t) {
          continue;
        }
        return null;
      }
      const s = o.strict;
      if (1 === t.deg) {
        const e = {
          k: "poly",
          p: _t(t.C, -1 / t.a),
          strict: s,
        };
        t.a > 0 ? r.push(e) : n.push(e);
      } else {
        const e = _t(t.C, -1 / t.a);
        (r.push({
          k: "sqrt",
          p: e,
          strict: s,
        }),
          n.push({
            k: "negsqrt",
            p: e,
            strict: s,
          }));
      }
    }
    return {
      lo: n,
      hi: r,
    };
  }
  function Yt(t, e) {
    const n = [],
      r = [],
      o = [],
      s = [];
    for (const i of t) {
      const t = Qt(i.P, e);
      if (!t) {
        return null;
      }
      if (0 !== t.deg) {
        if (1 === t.deg) {
          const e = {
            k: "poly",
            p: _t(t.C, -1 / t.a),
            strict: i.strict,
          };
          t.a > 0 ? o.push(e) : r.push(e);
        } else {
          s.push({
            p: _t(t.C, -1 / t.a),
            strict: i.strict,
          });
        }
      } else {
        n.push(i);
      }
    }
    const i = [],
      u = (t, e) =>
        i.push({
          P: t,
          strict: !!e,
        });
    for (const t of s) {
      u(Tt(t.p), t.strict);
    }
    for (const t of r) {
      for (const e of o) {
        const n = Wt(t),
          r = Wt(e);
        n && r && u(qt(n, r), t.strict || e.strict);
      }
    }
    for (const t of r) {
      const e = Wt(t);
      if (!e || !xt(e)) {
        continue;
      }
      const n = Mt(e);
      if (!(n < 0)) {
        for (const e of s) {
          u(qt(dt(n * n), e.p), t.strict || e.strict);
        }
      }
    }
    return n.concat(i);
  }
  function te(t, e) {
    let n = t;
    for (const t of e) {
      const e = Yt(n, t);
      if (!e) {
        return null;
      }
      n = e;
    }
    return n;
  }
  function ee(t, e) {
    for (const n of t) {
      for (const t of n.p.terms) {
        for (const n in t.v) {
          if (!e.has(n)) {
            return !1;
          }
        }
      }
    }
    return !0;
  }
  function ne(t, e) {
    let n = -1 / 0,
      r = 1 / 0,
      o = !1,
      s = !1;
    for (const r of t.allLo) {
      const t = Kt(r, e);
      if (!Number.isFinite(t)) {
        return null;
      }
      t > n && ((n = t), (o = !!r.strict));
    }
    for (const n of t.allHi) {
      const t = Kt(n, e);
      if (!Number.isFinite(t)) {
        return null;
      }
      t < r && ((r = t), (s = !!n.strict));
    }
    return {
      lo: n,
      hi: r,
      loS: o,
      hiS: s,
    };
  }
  function re(t, e, n) {
    const r = new Set(),
      o = [];
    for (const e of t) {
      const t = se(e) + "|" + !!e.strict;
      r.has(t) || (r.add(t), o.push(e));
    }
    if (0 === (t = o).length) {
      return {
        ok: !0,
        expr: null,
      };
    }
    if (1 === t.length) {
      return {
        ok: !0,
        expr: t[0],
      };
    }
    const s = [0, 0.25, 0.5, 0.75, 1];
    let i = [{}];
    for (const t of n) {
      const e = [];
      for (const n of i) {
        const r = ne(t, n);
        if (!r) {
          continue;
        }
        let o = Number.isFinite(r.lo) ? Math.max(r.lo, -6) : -6,
          i = Number.isFinite(r.hi) ? Math.min(r.hi, 6) : 6;
        if (!(o > i)) {
          for (const r of s) {
            const s = Object.assign({}, n);
            ((s[t.name] = o + (i - o) * r), e.push(s));
          }
        }
      }
      if (((i = e), i.length > 2e3)) {
        break;
      }
    }
    0 === i.length && (i = [{}]);
    let u = null,
      l = 0;
    for (const n of t) {
      let r = !0,
        o = 0;
      for (const s of i) {
        const i = Kt(n, s);
        if (Number.isFinite(i)) {
          o++;
          for (const o of t) {
            if (o === n) {
              continue;
            }
            const t = Kt(o, s);
            if (Number.isFinite(t) && (e ? i < t - 1e-9 : i > t + 1e-9)) {
              r = !1;
              break;
            }
          }
          if (!r) {
            break;
          }
        }
      }
      r && o > 0 && ((u = n), l++);
    }
    return 1 === l && u
      ? {
          ok: !0,
          expr: u,
        }
      : {
          ok: !1,
        };
  }
  function oe(t) {
    const e = wt(t.terms),
      n = {
        terms: e.filter((t) => Object.keys(t.v).length > 0),
      },
      r = e
        .filter((t) => 0 === Object.keys(t.v).length)
        .reduce((t, e) => t + e.c, 0),
      o = Ft(n);
    return "0" === o
      ? At(r)
      : 0 === r
        ? o
        : "-" === o.charAt(0)
          ? At(r) + " - " + o.slice(1).trim()
          : At(r) + " + " + o;
  }
  function se(t) {
    if ("poly" === t.k) {
      return oe(t.p);
    }
    if (xt(t.p)) {
      const e = Mt(t.p);
      if (e >= 0) {
        const n = Math.sqrt(e),
          r = Number.isInteger(n) ? String(n) : String(pt(n));
        return ("negsqrt" === t.k && 0 !== n ? "-" : "") + r;
      }
    }
    return ("negsqrt" === t.k ? "-" : "") + "sqrt(" + oe(t.p) + ")";
  }
  function ie(t) {
    if (!xt(t.p)) {
      return null;
    }
    const e = Mt(t.p);
    if ("poly" === t.k) {
      return e;
    }
    if (e < 0) {
      return null;
    }
    const n = Math.sqrt(e);
    return "sqrt" === t.k ? n : -n;
  }
  function ue(t, e, n) {
    const r = [];
    for (const o of t.terms) {
      let t = o.c;
      const s = {};
      for (const r in o.v) {
        r === e ? (t *= Math.pow(n, o.v[r])) : (s[r] = o.v[r]);
      }
      r.push({
        c: t,
        v: s,
      });
    }
    return {
      terms: wt(r),
    };
  }
  function le(t, e) {
    let n = t.p;
    for (const t in e) {
      n = ue(n, t, e[t]);
    }
    return {
      k: t.k,
      p: n,
      strict: t.strict,
    };
  }
  function ce(t, e, r) {
    const o = e.length;
    if (o < 2 || o > 4) {
      return null;
    }
    const s = (function (t, e) {
        const n = {},
          r = (t) => {
            if (!t || 1 !== t.length) {
              return null;
            }
            const n = t[0];
            return "id" === n.t && e.indexOf(n.v) >= 0
              ? {
                  type: "var",
                  name: n.v,
                }
              : "num" === n.t && 0 === n.v
                ? {
                    type: "zero",
                  }
                : null;
          };
        for (const e of t) {
          const t = r(e.left),
            o = r(e.right);
          if (!t || !o) {
            continue;
          }
          let s = 0;
          if (
            ("var" === t.type && "zero" === o.type
              ? ">=" === e.op || ">" === e.op
                ? (s = 1)
                : ("<=" !== e.op && "<" !== e.op) || (s = -1)
              : "zero" === t.type &&
                "var" === o.type &&
                ("<=" === e.op || "<" === e.op
                  ? (s = 1)
                  : (">=" !== e.op && ">" !== e.op) || (s = -1)),
            0 !== s)
          ) {
            const e = "var" === t.type ? t.name : o.name;
            Object.prototype.hasOwnProperty.call(n, e)
              ? n[e] !== s && (n[e] = 0)
              : (n[e] = s);
          }
        }
        const o = (t) => {
          const e = [];
          for (let r = 0; r < t.length; r++) {
            if (
              "id" === t[r].t &&
              "abs" === t[r].v &&
              t[r + 1] &&
              "(" === t[r + 1].t &&
              t[r + 2] &&
              "id" === t[r + 2].t &&
              n[t[r + 2].v] &&
              t[r + 3] &&
              ")" === t[r + 3].t
            ) {
              const o = t[r + 2].v;
              (1 === n[o]
                ? e.push({
                    t: "id",
                    v: o,
                  })
                : e.push(
                    {
                      t: "u-",
                    },
                    {
                      t: "id",
                      v: o,
                    },
                  ),
                (r += 3));
              continue;
            }
            e.push(t[r]);
          }
          return e;
        };
        return t.map((t) => ({
          left: o(t.left),
          right: o(t.right),
          op: t.op,
        }));
      })(t, e),
      i = (function (t, e) {
        const n = [];
        for (const r of t) {
          let t, o;
          try {
            ((t = Rt(r.left, e)), (o = Rt(r.right, e)));
          } catch (t) {
            return null;
          }
          const s = qt(t, o);
          switch (r.op) {
            case "<=":
              n.push({
                P: s,
                strict: !1,
              });
              break;

            case ">=":
              n.push({
                P: Tt(s),
                strict: !1,
              });
              break;

            case "<":
              n.push({
                P: s,
                strict: !0,
              });
              break;

            case ">":
              n.push({
                P: Tt(s),
                strict: !0,
              });
              break;

            case "=":
              n.push(
                {
                  P: s,
                  strict: !1,
                },
                {
                  P: Tt(s),
                  strict: !1,
                },
              );
              break;

            default:
              return null;
          }
        }
        return n;
      })(s, r);
    if (!i) {
      return null;
    }
    const u = [];
    for (let t = 0; t < o; t++) {
      const n = te(i, e.slice(t + 1));
      if (!n) {
        return null;
      }
      const r = Jt(n, e[t]);
      if (!r) {
        return null;
      }
      const o = new Set(e.slice(0, t));
      if (!ee(r.lo.concat(r.hi), o)) {
        return null;
      }
      const s = re(r.lo, !0, u),
        l = re(r.hi, !1, u);
      if (!s.ok || !l.ok) {
        return null;
      }
      u.push({
        name: e[t],
        lo: s.expr,
        hi: l.expr,
        allLo: r.lo,
        allHi: r.hi,
      });
    }
    return (function (t, e, n, r) {
      let o = 20240607;
      const s = () => (
          (o = (1103515245 * o + 12345) & 2147483647),
          o / 2147483647
        ),
        i = 1e-9,
        u = (t, e) => {
          switch (t) {
            case "<=":
              return e <= i;

            case ">=":
              return e >= -i;

            case "<":
              return e < -i;

            case ">":
              return e > i;

            case "=":
              return Math.abs(e) < i;

            case "!=":
              return Math.abs(e) > i;

            default:
              return !1;
          }
        },
        l = (e) => {
          for (const n of t) {
            let t, o;
            try {
              ((t = zt(n.left, e, r)), (o = zt(n.right, e, r)));
            } catch (t) {
              return !1;
            }
            if (!u(n.op, t - o)) {
              return !1;
            }
          }
          return !0;
        },
        c = (t) => {
          for (const e of n) {
            const n = ne(e, t);
            if (!n) {
              return !1;
            }
            const r = t[e.name];
            if (n.loS ? !(r > n.lo + i) : !(r >= n.lo - i)) {
              return !1;
            }
            if (n.hiS ? !(r < n.hi - i) : !(r <= n.hi + i)) {
              return !1;
            }
          }
          return !0;
        };
      for (let t = 0; t < 4e3; t++) {
        const t = {};
        for (const n of e) {
          t[n] = 12 * s() - 6;
        }
        if (l(t) !== c(t)) {
          return !1;
        }
      }
      for (let t = 0; t < 1200; t++) {
        const t = {};
        for (const e of n) {
          const n = ne(e, t);
          if (!n) {
            return !1;
          }
          const r = Math.max(n.lo, -6),
            o = Math.min(n.hi, 6);
          if (r > o) {
            return !1;
          }
          t[e.name] = r + (o - r) * s();
        }
        if (!l(t)) {
          return !1;
        }
      }
      return !0;
    })(t, e, u, r)
      ? (function (t) {
          const e = [],
            r = {};
          for (const o of t) {
            const t = o.lo ? le(o.lo, r) : null,
              s = o.hi ? le(o.hi, r) : null;
            if (!t && !s) {
              e.push(o.name + n);
              continue;
            }
            const i = t ? se(t) : null,
              u = s ? se(s) : null;
            if (t && s && i === u && !t.strict && !s.strict) {
              e.push(o.name + " = " + i);
              const n = ie(t);
              null !== n && (r[o.name] = n);
              continue;
            }
            t && s
              ? e.push(
                  i +
                    (t.strict ? " < " : " ≤ ") +
                    o.name +
                    (s.strict ? " < " : " ≤ ") +
                    u,
                )
              : t
                ? e.push(o.name + (t.strict ? " > " : " ≥ ") + i)
                : e.push(o.name + (s.strict ? " < " : " ≤ ") + u);
            const l = t ? ie(t) : null,
              c = s ? ie(s) : null;
            null !== l &&
              null !== c &&
              Math.abs(l - c) < 1e-12 &&
              (r[o.name] = (l + c) / 2);
          }
          return e.join(" ∧ ");
        })(u)
      : null;
  }
  function ae(t) {
    if (!t || t.length < 3) {
      return null;
    }
    if ("id" !== t[0].t) {
      return null;
    }
    const e = t[0].v;
    if ("sin" !== e && "cos" !== e && "tan" !== e) {
      return null;
    }
    if ("(" !== t[1].t) {
      return null;
    }
    if (")" !== t[t.length - 1].t) {
      return null;
    }
    let n = 0,
      r = -1;
    for (let e = 1; e < t.length; e++) {
      if ("(" === t[e].t) {
        n++;
      } else if (")" === t[e].t && (n--, 0 === n)) {
        r = e;
        break;
      }
    }
    return r !== t.length - 1
      ? null
      : {
          fn: e,
          inner: t.slice(2, r),
        };
  }
  function fe(t, e) {
    for (const n of t) {
      if ("?" === n.t) {
        return !1;
      }
      if ("id" === n.t && mt(n.v, e)) {
        return !1;
      }
    }
    return !0;
  }
  function he(t, e) {
    for (let n = 1; n <= 16; n++) {
      const r = Math.round(t * n);
      if (0 !== r) {
        if (Math.abs(r / n - t) < e) {
          return {
            p: r,
            q: n,
          };
        }
      } else if (Math.abs(t) < e) {
        return {
          p: 0,
          q: 1,
        };
      }
    }
    return null;
  }
  function pe(t) {
    if (!Number.isFinite(t)) {
      return String(t);
    }
    if (Math.abs(t) < 1e-12) {
      return "0";
    }
    const e = t / Math.PI,
      n = Math.round(e);
    if (Math.abs(e - n) < 1e-9) {
      return 0 === n ? "0" : 1 === n ? "π" : -1 === n ? "-π" : n + "π";
    }
    const r = he(e, 1e-9);
    if (r) {
      const { p: t, q: e } = r;
      return 1 === e
        ? 1 === t
          ? "π"
          : -1 === t
            ? "-π"
            : t + "π"
        : 1 === t
          ? "π/" + e
          : -1 === t
            ? "-π/" + e
            : t + "π/" + e;
    }
    return String(pt(t));
  }
  function ge(t, e, n, r) {
    let o = null,
      s = null,
      i = null;
    const u = ae(t),
      l = fe(e, n);
    if (u && l) {
      ((o = u.fn), (s = u.inner), (i = e));
    } else {
      const r = ae(e),
        u = fe(t, n);
      r && u && ((o = r.fn), (s = r.inner), (i = t));
    }
    if (!o) {
      return null;
    }
    let c;
    try {
      c = ht(i, n);
    } catch (t) {
      return null;
    }
    if (!Number.isFinite(c)) {
      return null;
    }
    const a = (function (t, e, n) {
      const r = (r) => {
          try {
            const o = jt(t, r, n, e);
            return Number.isFinite(o) ? o : null;
          } catch (t) {
            return null;
          }
        },
        o = r(0),
        s = r(1),
        i = r(2);
      if (null == o || null == s || null == i) {
        return null;
      }
      const u = s - o;
      return Math.abs(2 * u + o - i) > 1e-6
        ? null
        : {
            a: u,
            b: o,
          };
    })(s, r, n);
    if (!a || Math.abs(a.a) < 1e-12) {
      return null;
    }
    const f = a.a,
      h = a.b;
    let p = [];
    if ("sin" === o) {
      if (c < -1 || c > 1) {
        return null;
      }
      const t = Math.asin(c);
      p.push(t, Math.PI - t);
    } else if ("cos" === o) {
      if (c < -1 || c > 1) {
        return null;
      }
      const t = Math.acos(c);
      p.push(t, -t);
    } else {
      p.push(Math.atan(c));
    }
    const g = p.map((t) => (t - h) / f),
      m = "tan" === o ? Math.abs(Math.PI / f) : Math.abs((2 * Math.PI) / f),
      b = "tan" === o ? Math.PI : 2 * Math.PI,
      y = [];
    for (let t of g) {
      const e = t - Math.floor(t / m) * m;
      y.some((t) => Math.abs(t - e) < 1e-9) || y.push(e);
    }
    if (0 === y.length) {
      return null;
    }
    const d = (function (t) {
        const e = t / Math.PI,
          n = Math.round(e);
        if (Math.abs(e - n) < 1e-9) {
          return 0 === n ? "k" : 1 === n ? "kπ" : n + "kπ";
        }
        const r = he(e, 1e-9);
        if (r) {
          const { p: t, q: e } = r;
          return 1 === e
            ? 1 === t
              ? "kπ"
              : t + "kπ"
            : 1 === t
              ? "(1/" + e + ")kπ"
              : "(" + t + "/" + e + ")kπ";
        }
        return pt(e) + "kπ";
      })(m),
      N = y.map((t) => {
        let e = f * t + h,
          n = 0;
        for (; (e > b / 2 || e <= -b / 2) && n++ < 100;) {
          e > b / 2 ? (e -= b) : (e += b);
        }
        const o = (function (t, e, n) {
          const r = pe(t / e),
            o = n / e;
          if (
            r.indexOf("π") >= 0 &&
            Math.abs(o) > 1e-12 &&
            pe(o).indexOf("π") < 0
          ) {
            return o > 0 ? r + " - " + pt(o) : r + " + " + pt(-o);
          }
          return pe(t / e - o);
        })(e, f, h);
        return r + " = " + ("0" === o ? d : o + " + " + d);
      });
    return N.join(" ; ");
  }
  function me(t, e) {
    const n = String(t).trim(),
      s = !!(
        e &&
        e.unknowns &&
        Object.prototype.hasOwnProperty.call(e.unknowns, "k")
      ),
      i =
        "∅" === n ||
        "{}" === n ||
        -1 !== n.indexOf("∅") ||
        -1 !== n.indexOf("∈") ||
        (-1 !== n.indexOf("kπ") && !s) ||
        ((u = n), f.test(String(u))) ||
        r.some((t) => -1 !== n.indexOf(t)) ||
        o.some((t) => -1 !== n.indexOf(t));
    var u;
    const l = /[∨∪;∧∩]/;
    if (i && s && l.test(n)) {
      const t = n.split(/([∨∪;∧∩])/),
        r = [];
      let o = !0;
      for (const n of t) {
        const t = n.trim();
        if ("" === t || l.test(t)) {
          r.push(n);
          continue;
        }
        const s = me(t, e);
        let i;
        if ("string" == typeof s) {
          i = s;
        } else {
          if ("number" != typeof s || Number.isNaN(s)) {
            o = !1;
            break;
          }
          i = String(s);
        }
        if (-1 !== i.indexOf("k")) {
          o = !1;
          break;
        }
        r.push(n.replace(t, i));
      }
      if (o) {
        const t = r.join("");
        if (t !== n) {
          return t;
        }
      }
    }
    if (i) {
      return n;
    }
    const c = it(t);
    let a;
    try {
      a = ct(lt(c));
    } catch (t) {
      return !/[=<>]/.test(c) && NaN;
    }
    const p = bt(a);
    if (null !== p) {
      const t = yt(p, e);
      if (0 === t.length) {
        for (const t of p) {
          let n, r, o;
          try {
            n = ht(t.left, e);
          } catch (t) {
            return !1;
          }
          try {
            r = ht(t.right, e);
          } catch (t) {
            return !1;
          }
          if (Number.isNaN(n) || Number.isNaN(r)) {
            return !1;
          }
          if (
            ((o =
              "=" === t.op
                ? gt(n, r)
                : "!=" === t.op
                  ? !gt(n, r)
                  : Dt(t.op, n - r)),
            !o)
          ) {
            return !1;
          }
        }
        return !0;
      }
      if (p.some((t) => "=" !== t.op)) {
        if (1 === t.length) {
          const n = Gt(p, e, t[0]);
          return null == n ? NaN : n;
        }
        const n = ce(p, t, e);
        return null == n ? NaN : n;
      }
      const n = p.length,
        r = t.length;
      if (1 === n && 1 === r) {
        const n = ge(p[0].left, p[0].right, e, t[0]);
        if (null != n) {
          return n;
        }
        const r = (function (t, e, n, r) {
          const o = (o) => {
              try {
                const s = jt(t, o, n, r),
                  i = jt(e, o, n, r);
                return Number.isFinite(s) && Number.isFinite(i) ? s - i : NaN;
              } catch (t) {
                return NaN;
              }
            },
            s = [],
            i = [
              -1e4, -100, -10, -1, -0.5, -0.1, 0.1, 0.5, 1, 1.2, 1.5, 2, 3, 5,
              8, 10, 100, 1e4,
            ];
          for (const t of i) {
            const e = Pt(o, t);
            null != e && s.push(e);
          }
          const u = Bt(o);
          null != u && s.push(u);
          const l = s.filter(
            (t) => Number.isFinite(t) && Math.abs(o(t)) < 1e-6,
          );
          if (0 === l.length) {
            return null;
          }
          const c = [];
          for (const t of l) {
            c.some((e) => Math.abs(e - t) < 1e-6) || c.push(t);
          }
          return (
            c.sort((t, e) => t - e),
            c.map((t, e) => (c.length > 1 ? r + h(e + 1) : r) + "=" + pt(Ut(t)))
          );
        })(p[0].left, p[0].right, e, t[0]);
        return null == r ? NaN : r.join(",");
      }
      if (n === r && r >= 2) {
        const n = Lt(p, t, e);
        return null == n ? NaN : n.join(";");
      }
      return NaN;
    }
    const g =
      (function (t) {
        let e = 0;
        for (const n of t) {
          "id" !== n.t || ("π" !== n.v && "pi" !== n.v) || e++;
        }
        return e;
      })(a) >= 2;
    if (
      (function (t, e) {
        return t.some((t) => "id" === t.t && mt(t.v, e));
      })(a, e)
    ) {
      try {
        const t = (function (t, e) {
          const n = $(t, e);
          if (!n) {
            return null;
          }
          const r = [];
          for (let t = 0; t < n.mantissas.length; t++) {
            (t &&
              r.push({
                t: "*",
              }),
              r.push({
                t: "(",
              }));
            for (const e of n.mantissas[t]) {
              r.push(e);
            }
            r.push({
              t: ")",
            });
          }
          return r;
        })(a, e);
        if (t) {
          const n = Rt(t, e, g);
          return xt(n) ? pt(Mt(n)) : Ft(n, g);
        }
      } catch (t) {}
      try {
        const t = Rt(a, e, g);
        return xt(t) ? pt(Mt(t)) : Ft(t, g);
      } catch (t) {
        if (t && "not a polynomial: function of variable" === t.message) {
          try {
            const t = Rt(a, e, g, !0);
            return xt(t) ? pt(Mt(t)) : Ft(t, g);
          } catch (t) {
            return c;
          }
        }
        return NaN;
      }
    }
    if (g) {
      try {
        const t = Rt(a, e, !0);
        return xt(t) ? pt(Mt(t)) : Ft(t, !0);
      } catch (t) {}
    }
    return pt(ht(a, e));
  }
  t.extensions.register(
    new (class {
      constructor() {
        ((this.unknowns = {}),
          (this.resultReady = !1),
          (this.lastExpr = ""),
          (this.lastRaw = NaN),
          (this.lastText = ""),
          (this.lastKind = "error"),
          (this.lastProcess = ""));
      }
      getInfo() {
        return {
          id: "calculator",
          name: e("表达式计算", "表达式计算", "表达式计算（表达式计算）"),
          color1: "#5C9CF0",
          color2: "#3F7FD6",
          color3: "#2E63AD",
          blocks: [
            {
              opcode: "compute",
              blockType: t.BlockType.REPORTER,
              text: e(
                "计算 [EXPRESSION]",
                "calculate [EXPRESSION]",
                "计算（Calculate） [EXPRESSION]",
              ),
              arguments: {
                EXPRESSION: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "1 + 2 ^ 3",
                  acceptReporters: !0,
                },
              },
            },
            {
              opcode: "setUnknown",
              blockType: t.BlockType.COMMAND,
              text: e(
                "设置变量 [NAME] 为 [VALUE]",
                "set [NAME] to [VALUE]",
                "设置变量（Set Variable） [NAME] 为 [VALUE]",
              ),
              arguments: {
                NAME: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "x",
                },
                VALUE: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "0",
                  acceptReporters: !0,
                },
              },
            },
            {
              opcode: "getUnknown",
              blockType: t.BlockType.REPORTER,
              text: e(
                "查询变量 [NAME]",
                "value of variable [NAME]",
                "查询变量（Get Variable） [NAME]",
              ),
              arguments: {
                NAME: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "x",
                },
              },
            },
            {
              opcode: "deleteUnknown",
              blockType: t.BlockType.COMMAND,
              text: e(
                "删除变量 [NAME]",
                "delete variable [NAME]",
                "删除变量（Delete Variable） [NAME]",
              ),
              arguments: {
                NAME: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "x",
                },
              },
            },
            {
              opcode: "toBoolean",
              blockType: t.BlockType.BOOLEAN,
              text: e(
                "把 [VALUE] 转成布尔值",
                "convert [VALUE] to boolean",
                "把 [VALUE] 转成布尔值（To Boolean）",
              ),
              arguments: {
                VALUE: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "1",
                  acceptReporters: !0,
                },
              },
            },
            "---",
            {
              opcode: "storeResult",
              blockType: t.BlockType.COMMAND,
              text: e(
                "计算 [EXPRESSION] 并等待",
                "compute [EXPRESSION] and wait",
                "计算（Compute） [EXPRESSION] 并等待（Wait）",
              ),
              arguments: {
                EXPRESSION: {
                  type: t.ArgumentType.STRING,
                  defaultValue: "?^2 > 4",
                  acceptReporters: !0,
                },
              },
            },
            {
              opcode: "getProcess",
              blockType: t.BlockType.REPORTER,
              text: e("过程", "process", "过程（Process）"),
            },
            {
              opcode: "getResult",
              blockType: t.BlockType.REPORTER,
              text: e("结果", "result", "结果（Result）"),
            },
            "---",
            {
              opcode: "power",
              blockType: t.BlockType.REPORTER,
              text: e(
                "幂 [BASE] ^ [EXPONENT]",
                "[BASE] ^ [EXPONENT]",
                "幂（Power） [BASE] ^ [EXPONENT]",
              ),
              arguments: {
                BASE: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 2,
                },
                EXPONENT: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 10,
                },
              },
            },
            {
              opcode: "sqrt",
              blockType: t.BlockType.REPORTER,
              text: e(
                "平方根 √ [NUMBER]",
                "√ [NUMBER]",
                "平方根（Square Root） √ [NUMBER]",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 9,
                },
              },
            },
            {
              opcode: "abs",
              blockType: t.BlockType.REPORTER,
              text: e(
                "绝对值 | [NUMBER] |",
                "| [NUMBER] |",
                "绝对值（Absolute） | [NUMBER] |",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: -5,
                },
              },
            },
            {
              opcode: "sin",
              blockType: t.BlockType.REPORTER,
              text: e(
                "正弦 sin [NUMBER]",
                "sin [NUMBER]",
                "正弦（Sine） sin [NUMBER]",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 0,
                },
              },
            },
            {
              opcode: "cos",
              blockType: t.BlockType.REPORTER,
              text: e(
                "余弦 cos [NUMBER]",
                "cos [NUMBER]",
                "余弦（Cosine） cos [NUMBER]",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 0,
                },
              },
            },
            {
              opcode: "tan",
              blockType: t.BlockType.REPORTER,
              text: e(
                "正切 tan [NUMBER]",
                "tan [NUMBER]",
                "正切（Tangent） tan [NUMBER]",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 0,
                },
              },
            },
            {
              opcode: "log",
              blockType: t.BlockType.REPORTER,
              text: e(
                "对数 log [NUMBER] 底 [BASE]",
                "log [NUMBER] base [BASE]",
                "对数（Log） log [NUMBER] 底 [BASE]",
              ),
              arguments: {
                NUMBER: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 100,
                },
                BASE: {
                  type: t.ArgumentType.NUMBER,
                  defaultValue: 10,
                },
              },
            },
          ],
        };
      }
      evaluate(t) {
        const e = String(null == t ? "" : t);
        let n;
        try {
          n = me(e, this);
        } catch (t) {
          n = NaN;
        }
        return "number" == typeof n &&
          Number.isNaN(n) &&
          -1 !== e.indexOf(",") &&
          /[√|∨∧∪∩∈∅]/.test(e)
          ? ot(e.trim())
          : "string" == typeof n
            ? ot(n)
            : n;
      }
      compute(t) {
        const e = null == t || null == t.EXPRESSION ? "" : t.EXPRESSION;
        return I(this.evaluate(e));
      }
      storeResult(t) {
        const e = null == t || null == t.EXPRESSION ? "" : t.EXPRESSION,
          n = String(e);
        ((this.resultReady = !1),
          (this.lastExpr = n),
          (this.lastRaw = NaN),
          (this.lastText = ""),
          (this.lastKind = "error"),
          (this.lastProcess = ""));
        try {
          const t = this.evaluate(n);
          this.lastRaw = t;
          const e = "string" == typeof t ? t : s(t);
          this.lastKind = (function (t, e) {
            if ("boolean" == typeof t) {
              return "boolean";
            }
            if ("number" == typeof t) {
              return Number.isNaN(t) ? "error" : "number";
            }
            const n = String(e);
            return "∅" === n || "{}" === n || "Ø" === n || "ø" === n
              ? "empty"
              : -1 !== n.indexOf("∈ ℝ")
                ? "any"
                : /[<≤>≥∨∪∧∩]/.test(n)
                  ? "interval"
                  : -1 !== n.indexOf("=")
                    ? "solution"
                    : "polynomial";
          })(t, e);
          const r = tt(n, e, this.lastKind, this),
            o = "polynomial" === this.lastKind ? et(e) : null;
          if (o) {
            this.lastText = o.numeric;
            const t = r.split("\n"),
              e = [];
            for (const n of t) {
              if (
                -1 !== n.indexOf(o.symbol) &&
                /化简为|simplifies to/.test(n)
              ) {
                let t = n.split(o.symbol).join(o.numeric);
                ((t = t
                  .replace(/化简为/g, "的值约为")
                  .replace(/化简 \(Simplify\)/g, "的值约为")
                  .replace(/simplifies to/g, "is approximately")),
                  e.push(t));
              } else {
                e.push(n);
              }
              o.subLines &&
                -1 !== n.indexOf(o.symbol) &&
                /合并同类项|Combine like terms/.test(n) &&
                -1 === e.indexOf(o.subLines) &&
                e.push(o.subLines);
            }
            this.lastProcess = e.join("\n");
          } else {
            ((this.lastText = z(e)), (this.lastProcess = z(r)));
          }
          this.resultReady = !0;
        } catch (t) {
          ((this.lastText = "NaN"),
            (this.lastProcess = z(tt(n, "NaN", "error", this))));
        }
        return Promise.resolve(this.resultReady);
      }
      getProcess() {
        return (this.resultReady && this.lastProcess) || "";
      }
      getResult() {
        return (this.resultReady && this.lastText) || "";
      }
      toBoolean(t) {
        try {
          return (function (t) {
            if ("boolean" == typeof t) {
              return t;
            }
            if ("number" == typeof t) {
              return !Number.isNaN(t) && 0 !== t;
            }
            if (null == t) {
              return !1;
            }
            if ("string" == typeof t) {
              const e = t.trim();
              if ("" === e) {
                return !1;
              }
              const n = e.toLowerCase();
              if ("false" === n || "nan" === n || "假" === e) {
                return !1;
              }
              if ("true" === n || "真" === e) {
                return !0;
              }
              if (st.has(n) || st.has(e)) {
                return !1;
              }
              const r = Number(e);
              return !!Number.isNaN(r) || 0 !== r;
            }
            return !0;
          })(null == t ? void 0 : t.VALUE);
        } catch (t) {
          return !1;
        }
      }
      power(t) {
        try {
          const e = Number(null == t ? null : t.BASE),
            n = Number(null == t ? null : t.EXPONENT);
          if (!Number.isFinite(e) || !Number.isFinite(n)) {
            return NaN;
          }
          const r = Math.pow(e, n);
          return Number.isFinite(r) ? pt(r) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      sqrt(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          if (!Number.isFinite(e)) {
            return NaN;
          }
          const n = Math.sqrt(e);
          return Number.isFinite(n) ? pt(n) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      abs(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          return Number.isFinite(e)
            ? Number.isInteger(e)
              ? Math.abs(e)
              : pt(Math.abs(e))
            : NaN;
        } catch (t) {
          return NaN;
        }
      }
      sin(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          if (!Number.isFinite(e)) {
            return NaN;
          }
          const n = Math.sin(e);
          return Number.isFinite(n) ? pt(n) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      cos(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          if (!Number.isFinite(e)) {
            return NaN;
          }
          const n = Math.cos(e);
          return Number.isFinite(n) ? pt(n) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      tan(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          if (!Number.isFinite(e)) {
            return NaN;
          }
          if (Math.abs(Math.cos(e)) < 1e-12) {
            return NaN;
          }
          const n = Math.tan(e);
          return Number.isFinite(n) ? pt(n) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      log(t) {
        try {
          const e = Number(null == t ? null : t.NUMBER);
          let n = Number(null == t ? null : t.BASE);
          if (
            ((Number.isFinite(n) && 0 !== n) || (n = 10),
            !Number.isFinite(e) || e <= 0 || n <= 0 || Math.abs(n - 1) < 1e-12)
          ) {
            return NaN;
          }
          const r = Math.log(e) / Math.log(n);
          return Number.isFinite(r) ? pt(r) : NaN;
        } catch (t) {
          return NaN;
        }
      }
      setUnknown(t) {
        try {
          const e = String((null == t ? "" : t.NAME) || "").trim();
          if (!nt(e)) {
            return "badname";
          }
          this.unknowns || (this.unknowns = {});
          const n = String(
            null == (null == t ? null : t.VALUE) ? "" : t.VALUE,
          ).trim();
          if ("" === n) {
            return "badvalue";
          }
          let r;
          try {
            r = this.evaluate(n);
          } catch (t) {
            return "badvalue";
          }
          return "number" == typeof r && Number.isFinite(r)
            ? ((this.unknowns[e] = r), "ok")
            : "badvalue";
        } catch (t) {
          return "badvalue";
        }
      }
      getUnknown(t) {
        try {
          const e = null == t ? null : t.NAME,
            n = String(null == e ? "" : e).trim();
          if ((this.unknowns || (this.unknowns = {}), rt(n))) {
            const t = Object.keys(this.unknowns).sort();
            return t.length
              ? t.map((t) => t + "=" + String(I(this.unknowns[t]))).join(", ")
              : "∅";
          }
          return nt(n) && Object.prototype.hasOwnProperty.call(this.unknowns, n)
            ? this.unknowns[n]
            : "";
        } catch (t) {
          return "";
        }
      }
      deleteUnknown(t) {
        try {
          const e = null == t ? null : t.NAME,
            n = String(null == e ? "" : e).trim();
          if ((this.unknowns || (this.unknowns = {}), rt(n))) {
            return void (this.unknowns = {});
          }
          if (!nt(n)) {
            return;
          }
          delete this.unknowns[n];
        } catch (t) {}
      }
    })(),
  );
})(Scratch);
