! function(t) {
    "use strict";

    function e(e, n, r) {
        const o = function() {
            try {
                const e = void 0 !== t && t.vm || null;
                if (e && "function" == typeof e.getLocale) {
                    const t = String(e.getLocale() || "");
                    if (t) return t
                }
            } catch (t) {}
            try {
                if ("undefined" != typeof navigator && navigator.language) return String(navigator.language)
            } catch (t) {}
            return ""
        }();
        return o ? (t => {
            const e = String(null == t ? "" : t).toLowerCase();
            return "zh" === e || "zh-cn" === e || "zh-tw" === e || 0 === e.indexOf("zh-") || 0 === e.indexOf("zh_")
        })(o) ? e : n : r || e + "（" + n + "）"
    }
    const n = "∅",
        r = " ∈ ℝ",
        o = " ∧ ",
        s = ["∨", "∪", ";"],
        i = ["∧", "∩"];

    function u(t) {
        return wt(t) ? Vt(t) : "number" != typeof t ? String(t) : Number.isNaN(t) ? "NaN" : t === 1 / 0 ? "∞" : t === -1 / 0 ? "-∞" : String(Gt(t))
    }
    const l = {
            "<=": "≤",
            ">=": "≥",
            "!=": "≠"
        },
        c = t => l[t] || t;

    function a(t) {
        let e = "",
            n = null;
        for (const r of t) {
            let t, o;
            "num" === r.t ? (t = null != r.s ? r.s : u(r.v), o = "num") : "id" === r.t ? (t = r.v, o = "id") : "?" === r.t ? (t = "?", o = "id") : "u-" === r.t ? (t = "-", o = "un") : "(" === r.t ? (t = "(", o = "open") : ")" === r.t ? (t = ")", o = "close") : "," === r.t ? (t = ",", o = "comma") : (t = r.t, o = "op");
            let s = !1;
            "op" === o ? s = !0 : "num" === o || "id" === o ? s = "num" === n || "id" === n || "close" === n || "op" === n || "comma" === n : "open" === o && (s = "num" === n || "close" === n || "op" === n), s && e && " " !== e.charAt(e.length - 1) && (e += " "), e += t, "op" !== o && "comma" !== o || (e += " "), n = o
        }
        return r = e.trim(), ut(String(r).replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=/g, "≠"));
        var r
    }

    function f(t, e) {
        const n = t.map(t => ({
                t: t.t,
                v: t.v,
                s: t.s
            })),
            r = [],
            o = (t, e) => {
                const n = {
                    t: "num",
                    v: t
                };
                return null != e && (n.s = e), n
            },
            s = (t, s) => {
                const i = (t => {
                    try {
                        return Gt(Xt(t, e))
                    } catch (t) {
                        return null
                    }
                })(n.slice(t, t + s));
                if (null === i || Number.isNaN(i)) return !1;
                const u = a(n);
                n.splice(t, s, o(i));
                const l = a(n);
                return u !== l && r.push("= " + l), !0
            },
            i = (t, e, r) => {
                const o = [];
                for (let e = 0; e + 2 < n.length; e++) "num" !== n[e].t || t.indexOf(n[e + 1].t) < 0 || "num" !== n[e + 2].t || r && e > 0 && "u-" === n[e - 1].t || o.push(e);
                return o.length ? e ? o[o.length - 1] : o[0] : -1
            };
        for (let t = 0; t < 24 && (1 !== n.length || "num" !== n[0].t); t++) {
            let t = !1;
            for (let e = 0; e + 3 < n.length; e++)
                if ("id" === n[e].t && "(" === n[e + 1].t && "num" === n[e + 2].t && ")" === n[e + 3].t) {
                    t = s(e, 4);
                    break
                } if (t) continue;
            for (let e = 0; e < n.length; e++)
                if ("id" === n[e].t && Object.prototype.hasOwnProperty.call(St, n[e].v) && (!n[e + 1] || "(" !== n[e + 1].t)) {
                    const r = n[e].v;
                    n.splice(e, 1, o(St[r], r)), t = !0;
                    break
                } if (t) continue;
            for (let e = 0; e + 2 < n.length; e++)
                if ("(" === n[e].t && "num" === n[e + 1].t && ")" === n[e + 2].t && !(e > 0 && "id" === n[e - 1].t)) {
                    const s = n[e + 1],
                        i = a(n);
                    n.splice(e, 3, o(s.v, s.s));
                    const u = a(n);
                    i !== u && r.push("= " + u), t = !0;
                    break
                } if (t) continue;
            let e = i(["^"], !0, !1);
            if (e >= 0) {
                if (s(e, 3)) continue;
                return {
                    steps: r,
                    ok: !1
                }
            }
            let u = -1;
            for (let t = 0; t + 1 < n.length; t++)
                if ("u-" === n[t].t && "num" === n[t + 1].t) {
                    u = t;
                    break
                } if (u >= 0) {
                if (s(u, 2)) continue;
                return {
                    steps: r,
                    ok: !1
                }
            }
            if (e = i(["*", "/"], !1, !0), e < 0 && (e = i(["+", "-"], !1, !0)), e >= 0) {
                if (s(e, 3)) continue;
                return {
                    steps: r,
                    ok: !1
                }
            }
            break
        }
        return {
            steps: r,
            ok: 1 === n.length && "num" === n[0].t,
            final: 1 === n.length && "num" === n[0].t ? Gt(n[0].v) : null
        }
    }

    function h(t) {
        const e = String(t).trim();
        if (!e) return NaN;
        const n = Number(e);
        if (Number.isFinite(n)) return n;
        try {
            return Gt(Xt(kt(Et(xt(e))), {
                unknowns: {}
            }))
        } catch (t) {
            return NaN
        }
    }
    const p = "₀₁₂₃₄₅₆₇₈₉",
        m = /[₀-₉]+/;

    function g(t) {
        return String(t).split("").map(t => p[+t]).join("")
    }

    function b(t) {
        return String(t).replace(m, "")
    }

    function N(t) {
        const e = [];
        let n = null;
        for (const r of String(t).split(/[,;，；]/)) {
            const t = r.trim();
            if (!t) continue;
            const o = t.match(/^([?][₀-₉]*|[a-zA-Z][a-zA-Z0-9₀-₉]*)\s*=\s*(.+)$/);
            o ? (n = o[1], e.push({
                name: n,
                raw: o[2].trim(),
                num: h(o[2])
            })) : n && Number.isFinite(h(t)) && e.push({
                name: n,
                raw: t,
                num: h(t)
            })
        }
        return e
    }

    function y(t, e, n) {
        return t.map(t => "?" === t.t && Object.prototype.hasOwnProperty.call(e, "?") ? {
            t: "num",
            v: e["?"]
        } : "id" !== t.t || !Object.prototype.hasOwnProperty.call(e, t.v) || Object.prototype.hasOwnProperty.call(St, t.v) || n && n.unknowns && Object.prototype.hasOwnProperty.call(n.unknowns, t.v) ? t : {
            t: "num",
            v: e[t.v]
        })
    }

    function d(t, e, n) {
        try {
            const r = Xt(y(t.left, e, n), n),
                o = Xt(y(t.right, e, n), n);
            return {
                ok: Se(t.op, Gt(r - o)),
                left: r,
                right: o
            }
        } catch (t) {
            return null
        }
    }

    function M(t) {
        const e = [];
        for (const n of function(t) {
                const e = String(null == t ? "" : t).replace(/\d*\s*k\s*π/g, " ").replace(/\^\s*\d+/g, " ").match(/-?\d*\.?\d+\s*\/\s*\d+|-?\d*\s*π\s*\/\s*\d+|-?π\s*\/\s*\d+|-?\d+(?:\.\d+)?|-?π/g),
                    n = [];
                if (!e) return n;
                for (const t of e) {
                    const e = t.replace(/\s+/g, "");
                    if (e && -1 === n.indexOf(e) && n.push(e), n.length >= 8) break
                }
                return n
            }(t)) {
            const t = h(n);
            Number.isFinite(t) && -1 === e.indexOf(t) && e.push(t)
        }
        return e.sort((t, e) => t - e)
    }

    function x(t, e, n, r, o) {
        if (!n || !n.length) return [];
        const s = Math.max(1, .5 * Math.abs(n[0]), .5 * Math.abs(n[n.length - 1])),
            i = [],
            l = [];
        i.push(n[0] - s), l.push(e + " < " + u(n[0]));
        for (let t = 0; t < n.length; t++) i.push(n[t]), l.push(e + " = " + u(n[t])), t + 1 < n.length && (i.push((n[t] + n[t + 1]) / 2), l.push(u(n[t]) + " < " + e + " < " + u(n[t + 1])));
        i.push(n[n.length - 1] + s), l.push(e + " > " + u(n[n.length - 1]));
        const c = t.length > 1,
            a = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
            f = S(["，取 ", ", take ", ", take "]),
            h = S(["：", ": ", ": "]),
            p = S([" ；", " ; ", " ; "]),
            m = S(["无定义", "undefined", "无定义 (Undefined)"]),
            g = t => {
                const e = u(t);
                if (!Number.isFinite(t) || !/\./.test(e)) return e;
                if (e.split(".")[1].length <= 6) return e;
                const n = Number(t.toFixed(6));
                return 0 === n ? e : String(n)
            },
            b = S(c ? ["不等式组成立", "the system holds", "不等式组成立 (Holds)"] : ["不等式成立", "the inequality holds", "不等式成立 (Holds)"]),
            N = S(c ? ["不等式组不成立", "the system does not hold", "不等式组不成立 (Fails)"] : ["不等式不成立", "the inequality does not hold", "不等式不成立 (Fails)"]),
            y = [S(["按分界点划分数轴，逐段取点代入检验（真实计算）：", "Split the number line at these points and test one sample in each part:", "按分界点划分数轴并逐段取点代入 (Test intervals)："])];
        for (let s = 0; s < i.length; s++) {
            const M = {};
            M[e] = i[s];
            const x = -1 !== n.indexOf(i[s]) ? "" : f + e + " = " + u(i[s]),
                v = [];
            let E = !0;
            for (let e = 0; e < t.length; e++) {
                const n = d(t[e], M, o),
                    l = c ? (a[e] || e + 1 + ".") + " " : "";
                if (n)
                    if (n.ok || (E = !1), c) v.push(l + "左边 = " + g(Gt(n.left)) + "，右边 = " + g(Gt(n.right)) + "，" + (n.ok ? r.holds : r.fails));
                    else {
                        const t = Gt(n.left - n.right),
                            e = Number.isNaN(t),
                            o = e ? "" : t > 0 ? " > 0" : t < 0 ? " < 0" : "";
                        v.push("f(" + u(i[s]) + ") = " + (e ? m : g(t) + o) + "，" + (n.ok ? r.holds : r.fails))
                    }
                else E = !1, v.push(l + m)
            }
            y.push("  " + l[s] + x + h + v.join(p) + " → " + (E ? b : N))
        }
        return y
    }

    function v(t, e) {
        const n = [];
        for (const r of t.terms) {
            const t = Object.keys(r.v);
            let o = 0;
            if (1 === t.length && t[0] === e) {
                if (o = r.v[e], !Number.isInteger(o) || o < 1 || o > 12) return null
            } else if (0 !== t.length) return null;
            if (!Number.isFinite(r.c)) return null;
            n[o] = (n[o] || 0) + r.c
        }
        if (0 === n.length) return null;
        const r = [];
        for (let t = 0; t < n.length; t++) r.push(n[t] || 0);
        for (; r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12;) r.pop();
        return 1 === r.length && Math.abs(r[0]) < 1e-12 ? null : r.every(t => Number.isFinite(t)) ? r : null
    }

    function E(t) {
        const e = function(t) {
            const e = t => {
                    const e = t.slice(),
                        n = Math.max.apply(null, [1].concat(e.map(Math.abs)));
                    for (; e.length > 1 && Math.abs(e[e.length - 1]) < 1e-10 * n;) e.pop();
                    return e
                },
                n = (t, n) => {
                    const r = n.length - 1,
                        o = n[r];
                    if (r < 1 || !Number.isFinite(o) || Math.abs(o) < 1e-14) return null;
                    const s = t.slice();
                    for (let t = s.length - 1 - r; t >= 0; t--) {
                        const e = s[t + r] / o;
                        if (!Number.isFinite(e)) return null;
                        for (let o = 0; o <= r; o++) s[t + o] -= e * n[o]
                    }
                    const i = s.slice(0, Math.min(s.length, r));
                    return e(i.length ? i : [0])
                },
                r = [e(t.slice())];
            if (r[0].length <= 1) return r;
            var o;
            r.push(e((o = r[0]).length <= 1 ? [0] : o.slice(1).map((t, e) => t * (e + 1))));
            for (let t = 0; t < 16; t++) {
                const t = r[r.length - 1];
                if (t.length <= 1) break;
                const o = n(r[r.length - 2], t);
                if (!o || o.every(t => Math.abs(t) < 1e-12)) break;
                const s = e(o.map(t => -t));
                if (!s.length || s.every(t => Math.abs(t) < 1e-12)) break;
                r.push(s)
            }
            return r
        }(t);
        if (e.length < 2) return t.length > 1 ? 1 : 0;
        const n = (t, e) => {
                const n = t.length - 1,
                    r = t[n];
                if (!Number.isFinite(r) || 0 === r) return 0;
                let o = r > 0 ? 1 : -1;
                return e && n % 2 == 1 && (o = -o), o
            },
            r = t => {
                let r = 0,
                    o = 0;
                for (const s of e) {
                    const e = n(s, t);
                    e && (r && e !== r && o++, r = e)
                }
                return o
            },
            o = r(!0) - r(!1);
        return Number.isInteger(o) && o >= 0 ? o : null
    }

    function k(t) {
        return t.map(t => t && "?" === t.t ? {
            t: "id",
            v: "?"
        } : t)
    }

    function S(t) {
        return e(t[0], t[1], t[2])
    }

    function w(t, e) {
        const r = String(null == t ? "" : t);
        return !!r && (r === n || "{}" === r || (-1 !== r.indexOf("∈ ℝ") || -1 !== r.indexOf("∈ℝ") || (!!/[∨∪;→]/.test(r) || (-1 !== r.indexOf("kπ") || (!!/[₀₁₂₃₄₅₆₇₈₉]/.test(r) || !("inequality" !== e && "ineqSystem" !== e || !/[<>]/.test(r)))))))
    }

    function O(t, e, n) {
        const r = w(t, e);
        return n ? r ? "solution set" : "solution" : r ? "解集" : "解"
    }

    function A(t, e, n, r) {
        const o = String(null == n ? "" : n).trim();
        if ("error" === t) return null;
        if ("empty" === e) return S(["所以原方程（组）无解，解集为 " + o + "。", "Therefore there is no solution; the solution set is " + o + ".", "所以 (Therefore)：无解，解集为 " + o + "。"]);
        if ("any" === e) return S(["所以原不等式恒成立，解集为 " + o + "。", "Therefore the inequality holds for all real numbers; the solution set is " + o + ".", "所以 (Therefore)：恒成立，解集为 " + o + "。"]);
        if ("equation" === t) {
            const e = O(o, t);
            return S(["所以原方程的" + e + "为 " + o + "。", "Therefore the " + O(o, t, !0) + " of the equation is " + o + ".", "所以 (Therefore)：原方程的" + e + "为 " + o + "。"])
        }
        if ("equationSystem" === t) {
            const e = O(o, t);
            return S(["所以原方程组的" + e + "为 " + o + "。", "Therefore the " + O(o, t, !0) + " of the system of equations is " + o + ".", "所以 (Therefore)：原方程组的" + e + "为 " + o + "。"])
        }
        if ("trigEquation" === t) {
            const e = w(o, t) ? "通解（解集）" : "通解";
            return S(["所以原方程的" + e + "为 " + o + "。", "Therefore the " + (w(o, t) ? "general solution (solution set)" : "general solution") + " of the equation is " + o + ".", "所以 (Therefore)：原方程的" + e + "为 " + o + "。"])
        }
        if ("inequality" === t) {
            const e = O(o, t);
            return S(["所以原不等式的" + e + "为 " + o + "。", "Therefore the " + O(o, t, !0) + " of the inequality is " + o + ".", "所以 (Therefore)：原不等式的" + e + "为 " + o + "。"])
        }
        if ("ineqSystem" === t) {
            const e = O(o, t);
            return S(["所以原不等式组的" + e + "为 " + o + "。", "Therefore the " + O(o, t, !0) + " of the system of inequalities is " + o + ".", "所以 (Therefore)：原不等式组的" + e + "为 " + o + "。"])
        }
        return S("arithmetic" === t ? ["所以原式的值为 " + o + "。", "Therefore the value of the expression is " + o + ".", "所以 (Therefore)：原式的值为 " + o + "。"] : "polynomial" === t ? ["所以原式化简为 " + o + "。", "Therefore the expression simplifies to " + o + ".", "所以 (Therefore)：原式化简为 " + o + "。"] : "comparison" === t ? !0 === r ? ["所以该比较式成立。", "Therefore the comparison holds.", "所以 (Therefore)：该比较式成立。"] : !1 === r ? ["所以该比较式不成立。", "Therefore the comparison does not hold.", "所以 (Therefore)：该比较式不成立。"] : ["所以比较结果为 " + o + "。", "Therefore the comparison result is " + o + ".", "所以 (Therefore)：比较结果为 " + o + "。"] : ["所以结果为 " + o + "。", "Therefore the result is " + o + ".", "所以 (Therefore)：结果为 " + o + "。"])
    }

    function T(t, e, n) {
        try {
            return a(y(t.left, e, n)).replace(/\s*\*\s*/g, "×").replace(/\s+/g, "")
        } catch (t) {
            return ""
        }
    }

    function R(t, e, n, r, o, s) {
        const i = u(Gt(e.left)),
            l = u(Gt(e.right)),
            c = n ? "原方程组" : "原方程",
            a = n ? "the system of equations" : "the original equation",
            f = r && o ? T(r, o, s) : "",
            h = f && f !== i ? f + " = " + i : i;
        return e.ok ? S(["检验：把 " + t + " 代入" + c + "，左边 = " + h + " = 右边，成立。", "Check: substitute " + t + " into " + a + ": left = " + h + " = right, holds.", "检验 (Check)：把 " + t + " 代入 (Substitute) " + c + "：左边 = " + h + " = 右边，成立 (Holds)。"]) : S(["检验：把 " + t + " 代入" + c + "，左边 = " + h + "，右边 = " + l + "，不成立。", "Check: substitute " + t + " into " + a + ": left = " + h + ", right = " + l + ", does not hold.", "检验 (Check)：把 " + t + " 代入 (Substitute) " + c + "：左边 = " + h + "，右边 = " + l + "，不成立 (Fails)。"])
    }

    function q(t, e, n) {
        const r = (t, e) => {
                if (e >= t.length) return null;
                const n = t[e];
                let r;
                if ("(" === n.t) {
                    let n = 0;
                    r = e;
                    for (let o = e; o < t.length; o++)
                        if ("(" === t[o].t) n++;
                        else if (")" === t[o].t && (n--, 0 === n)) {
                        r = o + 1;
                        break
                    }
                    if (0 !== n) return null
                } else {
                    if ("num" !== n.t && "id" !== n.t) return null;
                    r = e + 1, t[r] && "^" === t[r].t && (r++, t[r] && r++)
                }
                return [e, r]
            },
            o = [];
        for (const e of [t.left, t.right])
            if (e)
                for (let t = 0; t < e.length; t++)
                    if ("/" === e[t].t) {
                        const n = r(e, t + 1);
                        n && o.push(e.slice(n[0], n[1]))
                    } const s = o.filter(t => t.some(t => "id" === t.t));
        if (!s.length) return null;
        const i = [];
        let l = !1;
        for (const t of s) {
            let r;
            try {
                r = Gt(Xt(y(t, e, n), n))
            } catch (t) {
                continue
            }
            const o = a(t).replace(/\s*\*\s*/g, "×").replace(/\s+/g, "").replace(/-/g, "−");
            i.push(o + " = " + u(r)), (!Number.isFinite(r) || Math.abs(r) < 1e-12) && (l = !0)
        }
        if (!i.length) return null;
        const c = Object.keys(e).map(t => t + " = " + u(e[t])).join(" , "),
            f = i.join("，");
        return S(l ? ["检验：当 " + c + " 时，分母 " + f + "，故 " + c + " 是增根，舍去。", "Check: at " + c + ", denominator " + f + ", so " + c + " is extraneous and discarded.", "检验 (Check)：当 " + c + " 时，分母 " + f + "，故 " + c + " 是增根 (Extraneous)，舍去。"] : ["检验：当 " + c + " 时，分母 " + f + " ≠ 0，故 " + c + " 是原方程的解。", "Check: at " + c + ", denominator " + f + " ≠ 0, so " + c + " is a solution of the original equation.", "检验 (Check)：当 " + c + " 时，分母 " + f + " ≠ 0，故 " + c + " 是原方程的解 (Solution)。"])
    }

    function F(t) {
        return String(t).replace(/\s*\^\s*/g, "^").replace(/\s*([+\-])\s*/g, "$1").trim()
    }

    function j(t) {
        return F(a(t))
    }

    function P(t) {
        return F(String(t).replace(/ ∧ /g, ", ")).replace(/,(?=\S)/g, ", ")
    }
    const B = [null, ["第一象限", "the first quadrant"],
        ["第二象限", "the second quadrant"],
        ["第三象限", "the third quadrant"],
        ["第四象限", "the fourth quadrant"]
    ];

    function U(t) {
        const e = B[t.quadrant];
        return [(t.unit ? "单位圆" : "半径为 " + t.radiusText + " 的圆") + "在" + e[0] + "内的四分之一圆盘", "the quarter disk of " + (t.unit ? "the unit circle" : "the circle with radius " + t.radiusText) + " in " + e[1]]
    }

    function I(t) {
        const e = t => String(t).replace(/\s*\*\s*/g, "*").replace(/\s*\/\s*/g, "/"),
            n = e(j(t.left)),
            r = j(t.right);
        return "0" === r ? n : n + " - " + e(/^-?\d+(?:\.\d+)?$/.test(r) ? r : "(" + r + ")")
    }

    function C(t, e, n) {
        let r;
        try {
            r = ce(t, n)
        } catch (t) {
            return null
        }
        if (!r || !Array.isArray(r.terms)) return null;
        let o = 0,
            s = 0;
        for (const t of r.terms) {
            const n = Object.keys(t.v || {});
            if (0 === n.length) o += t.c;
            else {
                if (1 !== n.length || n[0] !== e || 1 !== t.v[e]) return null;
                s += t.c
            }
        }
        return Number.isFinite(o) && Number.isFinite(s) ? [Gt(o), Gt(s)] : null
    }

    function V(t, e, n) {
        let r;
        try {
            r = ce(k(t), n)
        } catch (t) {
            return null
        }
        const o = {
                c0: 0
            },
            s = e[0],
            i = e[1];
        o[s] = 0, o[i] = 0;
        for (const t of r.terms) {
            const e = Object.keys(t.v);
            if (0 !== e.length)
                if (1 !== e.length || e[0] !== s || 1 !== t.v[s]) {
                    if (1 !== e.length || e[0] !== i || 1 !== t.v[i]) return null;
                    o[i] += t.c
                } else o[s] += t.c;
            else o.c0 += t.c
        }
        return [Gt(o[s]), Gt(o[i]), Gt(o.c0)]
    }
    const z = function() {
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
                    360: "0"
                },
                cos: {
                    0: "1",
                    30: "√3/2",
                    45: "√2/2",
                    60: "1/2",
                    90: "0",
                    180: "−1",
                    270: "0",
                    360: "1"
                },
                tan: {
                    0: "0",
                    30: "√3/3",
                    45: "1",
                    60: "√3",
                    180: "0",
                    360: "0"
                }
            };
        for (const n of Object.keys(e))
            for (const r of Object.keys(e[n])) {
                let o;
                try {
                    o = "sin" === n ? Math.sin(r * Math.PI / 180) : "cos" === n ? Math.cos(r * Math.PI / 180) : Math.tan(r * Math.PI / 180)
                } catch (t) {
                    o = NaN
                }
                t[n + "|" + r] = {
                    exact: e[n][r],
                    num: Gt(Math.abs(o) < 1e-12 ? 0 : o)
                }
            }
        return t
    }();

    function L(t) {
        const e = Ge(t, 1e-9);
        return e ? 1 === e.q ? String(e.p) : (e.p < 0 ? "−" : "") + Math.abs(e.p) + "/" + e.q : u(Gt(t))
    }

    function $(t) {
        if (!Number.isFinite(t) || Number.isInteger(t)) return null;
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
            if (l > 1e3) break;
            if (Math.abs(u / l - e) < 1e-9) return {
                p: u,
                q: l
            };
            n = o, r = s, o = u, s = l;
            const c = i - t;
            if (c < 1e-14) break;
            i = 1 / c
        }
        return null
    }

    function Z(t) {
        return -1 !== String(t).indexOf("%") ? String(t) : String(null == t ? "" : t).replace(/([-−]?)(\d+\.\d+)/g, (t, e, n) => {
            const r = $(Number(n));
            return r ? 1 === r.q ? e + r.p : e + r.p + "/" + r.q : t
        })
    }

    function D(t) {
        if ("string" == typeof t) return Z(t);
        if ("number" == typeof t && Number.isFinite(t)) {
            const e = Z(String(t));
            return e === String(t) ? t : e
        }
        return t
    }

    function X(t, e) {
        const n = function(t) {
            const e = [],
                n = {},
                r = t => {
                    if (n[t[0]]) return;
                    n[t[0]] = !0;
                    const r = t[1],
                        o = Number(t[2]),
                        s = r + "|" + o;
                    Object.prototype.hasOwnProperty.call(z, s) && e.push({
                        fn: r,
                        deg: o,
                        exact: z[s].exact,
                        num: z[s].num,
                        raw: t[0]
                    })
                },
                o = String(t),
                s = /(sin|cos|tan)\s*\(\s*(-?\d+(?:\.\d+)?)\s*°\s*\)/g;
            let i;
            for (; null !== (i = s.exec(o));) r(i);
            const u = o.replace(s, ""),
                l = /(sin|cos|tan)\s*(-?\d+(?:\.\d+)?)\s*°/g;
            for (; null !== (i = l.exec(u));) r(i);
            return e.length ? e : null
        }(t);
        if (!n) return null;
        if (/[a-zA-Z?]/.test(t.replace(/sin|cos|tan|deg/gi, ""))) return null;
        const r = [],
            o = {},
            s = [];
        for (const t of n) {
            const e = t.fn + "|" + t.deg;
            o[e] || (o[e] = !0, s.push(t.fn + t.deg + "° = " + t.exact))
        }
        r.push(S(["∵ " + s.join("，"), "Since " + s.join(", "), "∵ (Since) " + s.join("，")]));
        let i = t;
        for (const t of n) {
            const e = "(" + t.exact + ")";
            i = i.split(t.raw).join(e)
        }
        return i = F(i.replace(/\*/g, "×").replace(/\s+/g, "")), r.push(S(["∴ 原式 = " + i, "Therefore the expression = " + i, "∴ 原式 (Expr) = " + i])), {
            lines: r
        }
    }

    function G(t, e) {
        const n = function(t) {
            const e = String(null == t ? "" : t).trim(),
                n = /^log\s*\(\s*([^,()]+?)\s*(?:,\s*([^,()]+?)\s*)?\)$/i.exec(e);
            if (!n) return null;
            const r = n[1].trim(),
                o = null == n[2] ? "" : n[2].trim(),
                s = /^\d+(?:\.\d+)?$/;
            if (!s.test(r)) return null;
            const i = Number(r),
                u = "" === o ? 10 : s.test(o) ? Number(o) : NaN;
            return !Number.isFinite(i) || i <= 0 || !Number.isFinite(u) || u <= 0 || Math.abs(u - 1) < 1e-12 ? null : {
                raw: e,
                x: i,
                base: u,
                xTxt: r,
                baseTxt: o
            }
        }(t);
        if (!n) return null;
        const r = Gt(Math.log(n.x) / Math.log(n.base));
        if (!Number.isFinite(r)) return null;
        const o = Number(e);
        if (!(Number.isFinite(o) && Ht(r, o) || e === u(r) || e === L(r))) return null;
        const s = Gt(Math.log(n.x) / Math.LN10),
            i = Gt(Math.log(n.base) / Math.LN10),
            l = "log(" + n.xTxt + (n.baseTxt ? "," + n.baseTxt : "") + ")",
            c = t => Number.isInteger(t) || !!$(t),
            a = c(s) && c(i) ? " = " + L(s) + " / " + L(i) : "",
            f = l + " = lg" + n.xTxt + " / lg" + (n.baseTxt || "10") + a + " = " + e;
        return {
            lines: [S(["∵ 换底公式 logₐb = lgb / lga", "By change of base logₐb = lgb / lga", "∵ 换底公式 (Change of base)：logₐb = lgb / lga"]), S(["∴ 原式 = " + f, "Therefore the expression = " + f, "∴ 原式 (Expr) = " + f])]
        }
    }

    function H(t, e, n, r, o, s) {
        const i = t.length > 1,
            l = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
            a = [];
        if (i) {
            const e = t.map((t, e) => (l[e] || e + 1 + ".") + " " + I(t) + " " + c(t.op) + " 0");
            a.push(S(["移项，把各不等式化为标准形式：" + e.join(" ；") + "。", "Rearrange each inequality into standard form: " + e.join(" ; ") + ".", "移项化为标准形式 (Standard form)：" + e.join(" ；") + "。"]))
        } else {
            const n = t[0];
            a.push(S(["移项，化为标准形式：记 f(" + e + ") = " + I(n) + "，则原不等式即 f(" + e + ") " + c(n.op) + " 0。", "Rearrange into standard form: let f(" + e + ") = " + I(n) + "; the inequality becomes f(" + e + ") " + c(n.op) + " 0.", "移项化为标准形式 (Standard form)：记 f(" + e + ") = " + I(n) + "，原不等式即 f(" + e + ") " + c(n.op) + " 0。"]))
        }
        let f = !1;
        !i && n.length && (f = n.every(n => {
            const r = d(t[0], (t => {
                const n = {};
                return n[e] = t, n
            })(n), s);
            return r && Math.abs(Gt(r.left - r.right)) < 1e-6
        }));
        const h = n.map(t => e + " = " + u(t)).join(" , ");
        a.push(S(f ? ["令 f(" + e + ") = 0，解得临界点 " + h + "。", "Setting f(" + e + ") = 0 gives the critical points " + h + ".", "令 f(" + e + ") = 0 得临界点 (Critical points)：" + h + "。"] : [(i ? "由各约束确定分界点 " : "由对应方程与定义域确定分界点 ") + h + "。", "The boundaries are " + h + ".", "确定分界点 (Boundaries)：" + h + "。"]));
        for (const r of x(t, e, n, o, s)) a.push(r);
        return a.push(S(["把成立的各段合并，得 " + r + "。", "Combining the valid parts gives " + r + ".", "合并成立各段 (Combine)：" + r + "。"])), a
    }

    function _(t, e, n, r) {
        const o = String(null == n ? "" : n).trim(),
            s = (t, e, n) => S([t, e, n]);
        if ("any" === e) return s("该式对任意实数恒成立，解集为 " + o + "。", "The condition holds for all real numbers; the solution set is " + o + ".", "对任意实数恒成立 (All reals)，解集为 " + o + "。");
        if ("empty" === e) return s("该式无解，解集为空集 " + o + "。", "There is no solution; the solution set is empty (" + o + ").", "无解 (No solution)，解集为空集 " + o + "。");
        if ("error" === t) return s("该式计算无定义，无法得到结果。", "The expression is undefined; no result can be obtained.", "计算无定义 (Undefined)，无法得到结果。");
        if ("arithmetic" === t) return s("原式的值为 " + o + "。", "The value of the expression is " + o + ".", "原式的值为 (Value)：" + o + "。");
        if ("comparison" === t) return !0 === r ? s("该比较式成立，结果为真。", "The comparison holds; the result is true.", "该比较式成立 (holds)，结果为真 (true)。") : !1 === r ? s("该比较式不成立，结果为假。", "The comparison does not hold; the result is false.", "该比较式不成立 (does not hold)，结果为假 (false)。") : s("比较结果为 " + o + "。", "The comparison yields " + o + ".", "比较结果为 (Result)：" + o + "。");
        if ("polynomial" === t) return s("原式化简为 " + o + "。", "The expression simplifies to " + o + ".", "原式化简为 (Simplifies to)：" + o + "。");
        if ("trigEquation" === t) {
            const e = w(o, t);
            return s("方程的" + (e ? "通解（解集）" : "通解") + "为 " + o + "。", "The " + (e ? "general solution (solution set)" : "general solution") + " of the equation is " + o + ".", "方程的" + (e ? "通解（解集）" : "通解") + "为 " + o + "。")
        }
        if ("equationSystem" === t) {
            const e = O(o, t);
            return s("方程组的" + e + "为 " + o + "。", "The " + O(o, t, !0) + " of the system of equations is " + o + ".", "方程组的" + e + "为 (System solution)：" + o + "。")
        }
        if ("equation" === t) {
            const e = O(o, t);
            return s("方程的" + e + "为 " + o + "。", "The " + O(o, t, !0) + " of the equation is " + o + ".", "方程的" + e + "为 (Solution)：" + o + "。")
        }
        if ("ineqSystem" === t) {
            const e = O(o, t);
            return s("不等式组的" + e + "为 " + o + "。", "The " + O(o, t, !0) + " of the system of inequalities is " + o + ".", "不等式组的" + e + "为 (System solution)：" + o + "。")
        }
        if ("inequality" === t) {
            const e = O(o, t),
                n = O(o, t, !0),
                r = function(t) {
                    const e = String(null == t ? "" : t).trim();
                    if (!e || "∅" === e || -1 !== e.indexOf("∈") || /[∧∩,，]/.test(e)) return null;
                    const n = {
                            "≥": "ge",
                            "≤": "le",
                            ">": "gt",
                            "<": "lt",
                            "=": "eq"
                        },
                        r = {
                            gt: "lt",
                            lt: "gt",
                            ge: "le",
                            le: "ge",
                            eq: "eq"
                        },
                        o = {
                            gt: ["大于", "greater than"],
                            lt: ["小于", "less than"],
                            ge: ["不小于", "at least"],
                            le: ["不大于", "at most"],
                            eq: ["等于", "equal to"]
                        },
                        s = t => /^-?(?:\d+(?:\.\d+)?|π(?:\/\d+)?|\d*√\d+)$/.test(String(t).replace(/\s/g, "")),
                        i = [];
                    for (const t of e.split(/\s*(?:∨|∪|;)\s*/).filter(Boolean)) {
                        const e = t.trim(),
                            o = /^(.+?)\s*(≤|≥|<|>)\s*([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>)\s*(.+)$/.exec(e);
                        if (o) {
                            const t = o[1].trim(),
                                e = o[5].trim();
                            if (!s(t) || !s(e)) return null;
                            i.push({
                                nm: o[3],
                                pieces: [
                                    [r[n[o[2]]], t],
                                    [n[o[4]], e]
                                ]
                            });
                            continue
                        }
                        const u = /^([A-Za-z?][A-Za-z0-9_]*)\s*(≤|≥|<|>|=)\s*(.+)$/.exec(e);
                        if (u && s(u[3])) {
                            i.push({
                                nm: u[1],
                                pieces: [
                                    [n[u[2]], u[3].trim()]
                                ]
                            });
                            continue
                        }
                        const l = /^(.+?)\s*(≤|≥|<|>|=)\s*([A-Za-z?][A-Za-z0-9_]*)$/.exec(e);
                        if (!l || !s(l[1])) return null;
                        i.push({
                            nm: l[3],
                            pieces: [
                                [r[n[l[2]]], l[1].trim()]
                            ]
                        })
                    }
                    if (!i.length) return null;
                    const u = i[0].nm;
                    if (i.some(t => t.nm !== u)) return null;
                    if (1 === i.length && 1 === i[0].pieces.length && "eq" === i[0].pieces[0][0]) {
                        const t = i[0].pieces[0][1];
                        return [u + " 只能取 " + t, u + " can only be " + t, u + " 只能取 " + t + " (can only be " + t + ")"]
                    }
                    const l = i.map(t => t.pieces.map(t => o[t[0]][0] + " " + t[1]).join(" 且")),
                        c = i.map(t => t.pieces.map(t => o[t[0]][1] + " " + t[1]).join(" and "));
                    return [u + " 取" + l.join(" 或") + " 的一切实数", u + " can be any real number " + c.join(" or "), u + " 取" + l.join(" 或") + " 的一切实数 (any real number " + c.join(" or ") + ")"]
                }(o);
            return r ? s("不等式的" + e + "为 " + o + "，即 " + r[0] + "。", "The " + n + " of the inequality is " + o + ", i.e. " + r[1] + ".", "不等式的" + e + "为 (Solution)：" + o + "，即 (i.e.) " + r[2] + "。") : s("不等式的" + e + "为 " + o + "。", "The " + n + " of the inequality is " + o + ".", "不等式的" + e + "为 (Solution)：" + o + "。")
        }
        return s("结果为 " + o + "。", "The result is " + o + ".", "结果为 (Result)：" + o + "。")
    }

    function W(t, n, r, o, s) {
        const i = e("解：", "Solution: ", "解 (Solution)："),
            u = e("答：", "Answer: ", "答 (Answer)：");
        return [i + t, S(["综上，不存在实数 " + n + " 使其成立，故原不等式（组）无解。", "In no part does the condition hold, so there is no real solution for " + n + ".", "综上 (No solution)：无解。"]), S(["因此解集为 " + t + "。", "Hence the solution set is " + t + ".", "因此解集为 (Solution set)：" + t + "。"]), A(r, o, t, s) || "∴ " + t, u + _(r, o, t, s)]
    }

    function Y(t) {
        return String(t).replace(/(\d+\.\d{7,})/g, t => {
            const e = Number(Number(t).toFixed(6));
            return 0 === e ? t : String(e)
        }).replace(/\s*([*/^+\-])\s*/g, "$1").replace(/(\d)\*([A-Za-z?])(?![A-Za-z0-9_(])/g, "$1$2").trim()
    }

    function K(t, e) {
        const n = e && e.unknowns || {},
            r = [],
            o = t => {
                for (let e = 0; e < t.length; e++) {
                    const o = t[e];
                    let s = null;
                    if ("?" === o.t ? s = "?" : "id" !== o.t || Object.prototype.hasOwnProperty.call(St, o.v) || t[e + 1] && "(" === t[e + 1].t || (s = o.v), !s || !Object.prototype.hasOwnProperty.call(n, s)) continue;
                    const i = Number(n[s]);
                    Number.isFinite(i) && !r.some(t => t.name === s) && r.push({
                        name: s,
                        val: i
                    })
                }
            };
        return o(t.left), o(t.right), r
    }

    function Q(t, e) {
        const n = e && e.unknowns || {};
        return t.map((e, r) => {
            let o = null;
            if ("?" === e.t ? o = "?" : "id" !== e.t || Object.prototype.hasOwnProperty.call(St, e.v) || t[r + 1] && "(" === t[r + 1].t || (o = e.v), o && Object.prototype.hasOwnProperty.call(n, o)) {
                const e = Number(n[o]);
                if (Number.isFinite(e)) {
                    const n = t[r + 1],
                        o = t[r - 1];
                    return e < 0 && (n && "^" === n.t || o && ("u-" === o.t || -1 !== ["+", "-", "*", "/", "^"].indexOf(o.t))) ? {
                        t: "num",
                        v: e,
                        s: "(" + u(e) + ")"
                    } : {
                        t: "num",
                        v: e
                    }
                }
            }
            return e
        })
    }

    function J(t, e) {
        const n = [Y(a(t))];
        let r;
        try {
            r = f(t, e)
        } catch (t) {
            return n
        }
        for (const t of r.steps) {
            const e = Y(String(t).replace(/^=\s*/, ""));
            e !== n[n.length - 1] && n.push(e)
        }
        return n
    }

    function tt(t) {
        const e = t.map(t => t.name + "=" + u(t.val)).join("，"),
            n = t.map(t => t.name + " = " + u(t.val)).join(", ");
        return S(["当" + e + "时，", "When " + n + ",", "当" + e + "时 (When " + n + ")，"])
    }

    function et(t, e) {
        return K({
            left: t,
            right: []
        }, e)
    }

    function nt(t) {
        return String(t).replace(/([A-Za-z?π∞])\*([A-Za-z?π∞])(?![A-Za-z0-9_(])/g, "$1$2")
    }

    function rt(t, n, r, o, s) {
        const i = {
                solve: e("解：", "Solution: ", "解 (Solution)："),
                answer: e("答：", "Answer: ", "答 (Answer)："),
                orig: e("原式", "Expression", "原式 (Expr)"),
                items: e("各项：", "Terms: ", "各项 (Terms)："),
                shift: e("移项，得 ", "Rearrange: ", "移项 (Rearrange)："),
                solveR: e("解得 ", "Solve: ", "解得 (Solve)："),
                elim: e("逐个消元求解，得 ", "Solve by elimination: ", "消元 (Eliminate)："),
                check: e("代入检验：", "Substitute & check:", "检验 (Check)："),
                union: e("综合各约束，得 ", "Combine constraints: ", "综合 (Combine)："),
                prin: e("一个周期内的主值为 ", "Principal values in one period: ", "主值 (Principal)："),
                period: t => e("由周期性（周期 " + t + "），得通解", "By periodicity (period " + t + "), the general solution", "周期性通解（周期 " + t + "） / Periodic (" + t + ")"),
                comb: e("合并同类项并降幂排列，得 ", "Combine like terms & sort by degree: ", "合并同类项 (Combine)："),
                undef: e("计算无定义", "undefined", "计算无定义 (Undefined)"),
                holds: e("成立", "holds", "成立 (Holds)"),
                fails: e("不成立", "does not hold", "不成立 (Fails)")
            },
            l = String(null == t ? "" : t).trim(),
            h = String(null == n ? "" : n).trim(),
            p = [];
        let m = null,
            g = null,
            y = null,
            w = [],
            O = null;
        try {
            O = kt(Et(xt(l)))
        } catch (t) {
            O = null
        }
        if (O) {
            try {
                y = Wt(O)
            } catch (t) {
                y = null
            }
            if (y) try {
                w = Yt(y, s)
            } catch (t) {
                w = []
            }
        }
        const F = t => a(t.left) + " " + c(t.op) + " " + a(t.right);
        if ("empty" === r) return W(h, w[0] || "x", o, r, g).join("\n");
        const z = "arithmetic" === o && O && "" !== h && Number.isFinite(Number(h)) && et(O, s).length > 0,
            L = "inequality" === o && y && 1 === y.length && 1 === w.length && "any" !== r && "empty" !== r ? function(t, e, n, r) {
                const o = C(t.left, e, r),
                    s = C(t.right, e, r);
                if (!o || !s) return null;
                const i = o[1],
                    l = o[0],
                    a = s[1],
                    f = s[0],
                    h = Gt(i - a);
                if (!Number.isFinite(h) || Math.abs(h) < 1e-12) return null;
                const p = c(t.op),
                    m = h < 0 ? {
                        "<": ">",
                        ">": "<",
                        "≤": "≥",
                        "≥": "≤"
                    } [p] : p;
                if (!m) return null;
                const g = Gt((f - l) / h);
                if (!Number.isFinite(g)) return null;
                const b = String(null == n ? "" : n).trim();
                if (/[∨∪∧∩,，]/.test(b)) return null;
                const N = b.replace(/^.*?[≤≥<>=]\s*/, "").trim();
                if (!/^-?\d+(?:\.\d+)?$/.test(N)) return null;
                const y = M(b);
                if (1 !== y.length || Math.abs(y[0] - g) > 1e-9) return null;
                if ((/(≤|≥|<|>|=)/.exec(b) || [])[1] !== m) return null;
                const d = t => u(Gt(t)).replace(/-/g, "−"),
                    x = (t, e) => Math.abs(t - 1) < 1e-12 ? e : Math.abs(t + 1) < 1e-12 ? "−" + e : d(t) + e,
                    v = [],
                    E = l > 0 ? d(f) + " − " + d(l) : l < 0 ? d(f) + " + " + d(-l) : d(f);
                if (0 === a && 0 !== l) {
                    const t = l > 0 ? "减去 " + d(l) : "加上 " + d(-l),
                        n = l > 0 ? "Subtract " + d(l) + " from both sides" : "Add " + d(-l) + " to both sides";
                    v.push(S(["两边同时" + t + "，得：", n + ":", "两边同时" + t + " (Both sides)："])), v.push(x(i, e) + " " + p + " " + E), v.push(x(h, e) + " " + p + " " + d(f - l))
                } else 0 !== a && (v.push(S(["移项并合并同类项，得：", "Move the terms in " + e + " to the left and combine:", "移项并合并同类项 (Rearrange)："])), v.push(x(h, e) + " " + p + " " + d(f - l)));
                if (Math.abs(h - 1) > 1e-12) {
                    const t = Gt(1 / h),
                        n = Number.isFinite(t) && Math.abs(t - Math.round(t)) < 1e-9 && Math.abs(t) > 1,
                        r = n,
                        o = n ? t : h,
                        s = o < 0,
                        i = (r ? "两边同时乘以 " : "两边同时除以 ") + d(o) + (s ? "（负数，不等号方向改变）" : "（正数，不等号方向不变）") + "，得：",
                        u = (r ? "Multiply both sides by " : "Divide both sides by ") + d(o) + (s ? " (negative, reverse the inequality sign)" : " (positive, the sign stays)") + ":";
                    v.push(S([i, u, (r ? "两边同时乘以 " : "两边同时除以 ") + d(o) + "（" + (s ? "变号 / reverse" : "不变号 / sign stays") + "）："])), v.push(e + " " + m + " " + d(g))
                }
                return {
                    lines: v
                }
            }(y[0], w[0], h, s) : null,
            $ = "equation" === o || "equationSystem" === o || "polynomial" === o || "inequality" === o || "ineqSystem" === o ? y && y.length ? function(t, e) {
                const n = [];
                for (const r of t || [])
                    for (const t of K(r, e)) n.some(e => e.name === t.name) || n.push(t);
                return n
            }(y, s) : O ? et(O, s) : [] : [],
            Z = $.length > 0,
            D = "equation" === o || "equationSystem" === o || "trigEquation" === o,
            rt = "inequality" === o || "ineqSystem" === o ? function(t) {
                if (!t || !t.length) return null;
                const e = t.join("、"),
                    n = t.join(", ");
                return S(["设未知数为 " + e + "。", "Let the unknown" + (t.length > 1 ? "s" : "") + " be " + n + ".", "设未知数为 (Let the unknown be) " + e + "。"])
            }(w) : null,
            ot = "arithmetic" !== o || z ? null : X(l),
            st = ot || "arithmetic" !== o || z ? null : G(l, h);
        !!L || "comparison" === o || z || Z || D || !!ot || !!st ? (p.push(i.solve.trim()), rt && p.push(rt), Z ? (p.push(tt($)), p.push(l)) : !L && !D || ot || st || p.push(l)) : rt ? (p.push(i.solve.trim()), p.push(rt), p.push(O && "arithmetic" === o ? i.orig + " = " + a(O) : l)) : p.push(i.solve + (O && "arithmetic" === o ? i.orig + " = " + a(O) : l));
        const it = !y || 1 !== y.length || 1 !== w.length || "equation" !== o && "inequality" !== o ? null : function(t, e, n) {
            try {
                const r = v(ue(ce(k(t.left), n), ce(k(t.right), n)), e);
                if (!r) return null;
                const o = E(r);
                if (null == o) return null;
                const s = ve(t.left, t.right, n, e).map(ge);
                return {
                    degree: r.length - 1,
                    sturm: o,
                    found: s.length,
                    roots: s,
                    complete: o === s.length
                }
            } catch (t) {
                return null
            }
        }(y[0], w[0], s);
        if ("arithmetic" === o) {
            if (ot)
                for (const t of ot.lines) p.push(t);
            else if (st)
                for (const t of st.lines) p.push(t);
            else if (z)
                for (const t of function(t, e, n) {
                        const r = [],
                            o = et(t, e);
                        o.length && r.push(tt(o)), r.push(Y(a(t)));
                        const s = J(Q(t, e), e),
                            i = s[s.length - 1],
                            u = /^-?\d+(?:\.\d+)?$/;
                        "" !== n && u.test(i) && u.test(n) && (s[s.length - 1] = n);
                        for (const t of s) r.push("=" + t);
                        return r
                    }(O, s, h)) p.push(t);
            else if (O) {
                const t = f(O, s);
                if (t.ok && t.steps.length)
                    for (const e of t.steps) p.push(e);
                else t.ok && p.push("= " + u(t.final))
            }
        } else if ("comparison" === o)
            if (y && 1 === y.length) {
                const t = d(y[0], {}, s);
                t && (g = t.ok);
                for (const e of function(t, e, n, r) {
                        const o = c(t.op),
                            s = [],
                            i = K(t, n);
                        i.length && s.push(tt(i)), s.push(Y(a(t.left)) + o + Y(a(t.right)));
                        const u = J(Q(t.left, n), n),
                            l = J(Q(t.right, n), n),
                            f = Math.max(u.length, l.length);
                        for (let t = 0; t < f; t++) {
                            const e = u[Math.min(t, u.length - 1)] + o + l[Math.min(t, l.length - 1)];
                            e !== s[s.length - 1] && s.push(e)
                        }
                        return e && s.push(e.ok ? r.holds : r.fails), s
                    }(y[0], t, s, i)) p.push(e)
            } else p.push(l);
        else if ("polynomial" === o)
            if (Z && O) {
                const t = function(t, e) {
                    const n = Q(t, e),
                        r = function(t) {
                            if (!t || !t.length) return null;
                            const e = [];
                            let n = !0;
                            for (const r of t) {
                                if (n) {
                                    if ("num" === r.t || "?" === r.t || "id" === r.t) {
                                        e.push(r), n = !1;
                                        continue
                                    }
                                    return null
                                }
                                if ("*" !== r.t) return null;
                                n = !0
                            }
                            return n ? null : e
                        }(n);
                    if (!r) return nt(Y(a(n)));
                    const o = [],
                        s = [],
                        i = [];
                    for (const t of r) "num" === t.t ? o.push(t) : "id" === t.t && Object.prototype.hasOwnProperty.call(St, t.v) ? s.push(t) : i.push(t);
                    const l = [];
                    if (o.length) {
                        let t = 1;
                        for (const e of o) t *= Number(e.v);
                        const e = u(Gt(t));
                        l.push(t < 0 ? "(" + e + ")" : e)
                    }
                    for (const t of s) l.push(a([t]));
                    for (const t of i) l.push(a([t]));
                    return l.join("") || nt(Y(a(n)))
                }(O, s);
                p.push("=" + t);
                const e = nt(Y(h));
                e && e !== t && p.push("=" + e)
            } else {
                if (O) {
                    const t = function(t) {
                        const e = [];
                        let n = [],
                            r = 0;
                        for (const o of t) "(" === o.t ? r++ : ")" === o.t && r--, 0 !== r || "+" !== o.t && "-" !== o.t || !n.length ? n.push(o) : (e.push(n), n = "-" === o.t ? [{
                            t: "u-"
                        }] : []);
                        return n.length && e.push(n), e
                    }(O);
                    t.length > 1 && p.push(i.items + t.map(a).join(" , "))
                }
                p.push(i.comb + h)
            }
        else if ("trigEquation" === o) {
            const t = N(h).map(t => t.raw.replace(/\s*\+\s*\d*\s*k\s*π\s*$/, "").trim()).filter(Boolean);
            t.length && p.push(i.prin + t.join(" , "));
            const e = /\d*\s*k\s*π/.exec(h),
                n = e && -1 !== e[0].replace(/\s/g, "").indexOf("2kπ") ? "2π" : "π";
            p.push(i.period(n))
        } else if ("equation" === o || "equationSystem" === o) {
            const t = "equation" === o && y && 1 === y.length && 1 === w.length ? function(t, e, n, r) {
                    if (!t || "=" !== t.op) return null;
                    const o = C(t.left, e, r),
                        s = C(t.right, e, r);
                    if (!o || !s) return null;
                    const i = o[1],
                        l = o[0],
                        c = s[1],
                        a = s[0];
                    if (Math.abs(c) > 1e-12) return null;
                    const f = Gt(i);
                    if (!Number.isFinite(f) || Math.abs(f) < 1e-12) return null;
                    const h = Gt((a - l) / f);
                    if (!Number.isFinite(h)) return null;
                    const p = N(String(null == n ? "" : n).trim());
                    if (1 !== p.length) return null;
                    if (b(p[0].name) !== b(e)) return null;
                    if (!Number.isFinite(p[0].num) || Math.abs(p[0].num - h) > 1e-9) return null;
                    const m = t => u(Gt(t)).replace(/-/g, "−"),
                        g = t => Math.abs(t - 1) < 1e-12 ? e : Math.abs(t + 1) < 1e-12 ? "−" + e : m(t) + e,
                        y = [];
                    if (Math.abs(l) > 1e-12) {
                        const t = l > 0 ? " − " : " + ";
                        y.push(g(f) + " = " + m(a) + t + m(Math.abs(l))), y.push(g(f) + " = " + m(a - l))
                    }
                    return Math.abs(f - 1) > 1e-12 && y.push(e + " = " + m(h)), {
                        lines: y
                    }
                }(y[0], w[0], h, s) : null,
                e = !t && "equation" === o && y && 1 === y.length && 1 === w.length ? function(t, e, n, r) {
                    if (!t || "=" !== t.op) return null;
                    let o = null;
                    try {
                        o = v(ue(ce(k(t.left), r), ce(k(t.right), r)), e)
                    } catch (t) {
                        o = null
                    }
                    if (!o || 3 !== o.length) return null;
                    const s = Gt(o[0]),
                        i = Gt(o[1]),
                        l = Gt(o[2]);
                    if (!Number.isFinite(l) || Math.abs(l) < 1e-12) return null;
                    if (!Number.isFinite(i) || !Number.isFinite(s)) return null;
                    const c = Gt(i * i - 4 * l * s);
                    if (!Number.isFinite(c)) return null;
                    const a = N(String(null == n ? "" : n).trim());
                    if (a.length < 1 || a.length > 2) return null;
                    if (a.some(t => b(t.name) !== b(e) || !Number.isFinite(t.num))) return null;
                    const f = a.map(t => t.num).sort((t, e) => t - e),
                        h = [],
                        p = t => u(Gt(t)).replace(/-/g, "−");
                    if (c > 1e-12) {
                        const t = Math.sqrt(c),
                            e = [Gt((-i + t) / (2 * l)), Gt((-i - t) / (2 * l))].sort((t, e) => t - e);
                        if (e.length !== f.length || e.some((t, e) => Math.abs(t - f[e]) > 1e-6)) return null;
                        h.push({
                            sq: t,
                            ddesc: "> 0",
                            cnt: "two"
                        })
                    } else {
                        if (!(Math.abs(c) <= 1e-12)) return null;
                        {
                            const t = Gt(-i / (2 * l));
                            if (1 !== f.length || Math.abs(t - f[0]) > 1e-6) return null;
                            h.push({
                                sq: 0,
                                ddesc: "",
                                cnt: "one"
                            })
                        }
                    }
                    const m = [];
                    m.push(S(["这里 a = " + p(l) + "，b = " + p(i) + "，c = " + p(s) + "。", "Here a = " + p(l) + ", b = " + p(i) + ", c = " + p(s) + ".", "这里 (Here) a = " + p(l) + "，b = " + p(i) + "，c = " + p(s) + "。"]));
                    const g = Gt(i * i),
                        y = Gt(4 * l * s),
                        d = y < 0 ? "+ " + p(-y) : "− " + p(y),
                        M = h[0].ddesc ? " " + h[0].ddesc : "";
                    m.push(S(["Δ = b² − 4ac = (" + p(i) + ")² − 4×" + p(l) + "×" + p(s) + " = " + p(g) + " " + d + " = " + p(c) + M + "，", "Δ = b² − 4ac = (" + p(i) + ")² − 4×" + p(l) + "×" + p(s) + " = " + p(g) + " " + d + " = " + p(c) + M + ",", "Δ = b² − 4ac = (" + p(i) + ")² − 4×" + p(l) + "×" + p(s) + " = " + p(g) + " " + d + " = " + p(c) + M + "，"])), m.push(S(["two" === h[0].cnt ? "方程有两个不相等的实数根。" : "方程有两个相等的实数根。", "two" === h[0].cnt ? "The equation has two distinct real roots." : "The equation has two equal real roots.", ("two" === h[0].cnt ? "有两个不等实根 (two distinct roots)" : "有两个相等实根 (equal roots)") + "。"])), m.push(S(["由求根公式 x = (−b ± √Δ) / (2a)，得", "By the quadratic formula x = (−b ± √Δ) / (2a), we get", "求根公式 (Quadratic formula) x = (−b ± √Δ) / (2a)，得"]));
                    const x = Gt(-i),
                        E = Gt(2 * l),
                        w = Math.abs(h[0].sq - Math.round(h[0].sq)) < 1e-12 ? p(Math.round(h[0].sq)) : "√" + p(c);
                    return m.push("x = (" + p(x) + " ± √" + p(c) + ") / " + p(E) + " = (" + p(x) + " ± " + w + ") / " + p(E)), {
                        lines: m
                    }
                }(y[0], w[0], h, s) : null,
                n = "equationSystem" === o && y && 2 === y.length && 2 === w.length ? function(t, e, n, r) {
                    if (!t || 2 !== t.length || 2 !== e.length) return null;
                    if (t.some(t => "=" !== t.op)) return null;
                    const o = V(t[0].left, e, r),
                        s = V(t[1].left, e, r),
                        i = V(t[0].right, e, r),
                        l = V(t[1].right, e, r);
                    if (!(o && s && i && l)) return null;
                    const c = Gt(o[0] - i[0]),
                        a = Gt(o[1] - i[1]),
                        f = Gt(i[2] - o[2]),
                        h = Gt(s[0] - l[0]),
                        p = Gt(s[1] - l[1]),
                        m = Gt(l[2] - s[2]);
                    if (![c, a, f, h, p, m].every(Number.isFinite)) return null;
                    const g = e[0],
                        y = e[1],
                        M = N(String(null == n ? "" : n).trim());
                    if (2 !== M.length) return null;
                    const x = {};
                    for (const t of M) x[b(t.name)] = t.num;
                    if (!Number.isFinite(x[g]) || !Number.isFinite(x[y])) return null;
                    const v = (t, e, n) => Math.abs(t * x[g] + e * x[y] - n) < 1e-6;
                    if (!v(c, a, f) || !v(h, p, m)) return null;
                    const E = t => u(Gt(t)).replace(/-/g, "−"),
                        k = (t, e) => (Math.abs(Math.abs(t) - 1) < 1e-12 ? "" : E(Math.abs(t))) + e,
                        w = (t, e, n) => Math.abs(t) < 1e-12 ? "" : (n ? t < 0 ? "−" : "" : t < 0 ? " − " : " + ") + k(t, e),
                        O = (t, e, n) => (w(t, g, !0) + w(e, y, !1) + " = " + E(n)).trim(),
                        A = Math.abs(a) > 1e-12 || Math.abs(p) > 1e-12 ? a : c,
                        R = Math.abs(a) > 1e-12 || Math.abs(p) > 1e-12 ? p : h,
                        q = Math.abs(a) > 1e-12 || Math.abs(p) > 1e-12 ? y : g;
                    if (Math.abs(A) < 1e-12 || Math.abs(R) < 1e-12) return null;
                    const F = ((t, e) => {
                        for (t = Math.abs(Math.round(t)), e = Math.abs(Math.round(e)); e;) {
                            const n = t % e;
                            t = e, e = n
                        }
                        return t || 1
                    })(A, R);
                    let j = Gt(R / F),
                        P = Gt(-A / F);
                    j < 0 && (j = -j, P = -P);
                    const B = Gt(j * (q === y ? c : a) + P * (q === y ? h : p));
                    let U = Gt(j * f + P * m);
                    if (Math.abs(B) < 1e-12) return null;
                    let I = B;
                    I < 0 && (I = -I, U = -U);
                    const C = q === y ? g : y,
                        z = (Math.abs(j - 1) < 1e-12 || E(j), Math.abs(P) < 1e-12 || Math.abs(Math.abs(P) - 1) < 1e-12 ? "" : E(Math.abs(P)) + "×"),
                        L = [];
                    L.push("① " + O(c, a, f)), L.push("② " + O(h, p, m));
                    const $ = "① " + (0 === P ? "" : (P < 0 ? "− " : "+ ") + z + "②") + "，消去 " + q + "，得";
                    L.push(S([$, $.replace("①", "Eq.①").replace("②", "Eq.②").replace("，消去", ", eliminate").replace("，得", ", get"), $])), L.push(k(I, C) + " = " + E(U)), L.push(C + " = " + E(Gt(U / I)));
                    const Z = x[C],
                        D = q === y ? p : h,
                        X = Gt((C === g ? h : p) * Z);
                    L.push(S(["把 " + C + " = " + E(Z) + " 代入 ②，得", "Substitute " + C + " = " + E(Z) + " into Eq.②, get", "把 (Substitute) " + C + " = " + E(Z) + " 代入 ②，得"]));
                    const G = D < 0 ? " − " : " + ";
                    L.push(E(X) + G + k(D, q) + " = " + E(m)), L.push(q + " = " + E(x[q]));
                    const H = d(t[0], x, r);
                    return H && L.push(S(["检验：代入①，" + T(t[0], x, r) + " = " + E(H.left) + "，成立。", "Check: substitute into Eq.①, " + T(t[0], x, r) + " = " + E(H.left) + ", holds.", "检验 (Check)：代入①，" + T(t[0], x, r) + " = " + E(H.left) + "，成立。"])), {
                        lines: L
                    }
                }(y, w, h, s) : null;
            if (t && t.lines && t.lines.length)
                for (const e of t.lines) p.push(e);
            else if (e && e.lines && e.lines.length)
                for (const t of e.lines) p.push(t);
            else if (n && n.lines && n.lines.length)
                for (const t of n.lines) p.push(t);
            else {
                y && y.length && p.push(i.shift + y.map(t => "(" + a(t.left) + ") - (" + a(t.right) + ") = 0").join(" ; "));
                const t = N(h);
                t.length && p.push(("equationSystem" === o ? i.elim : i.solveR) + t.map(t => t.name + " = " + t.raw).join(" , "))
            }
            const r = function(t) {
                const e = [];
                let n = {};
                for (const r of t) {
                    const t = b(r.name);
                    Object.prototype.hasOwnProperty.call(n, t) && (e.push(n), n = {}), n[t] = r.num
                }
                return Object.keys(n).length && e.push(n), e
            }(N(h).filter(t => Number.isFinite(t.num)));
            if (!e && !n && y && y.length && r.length && r.length <= 4) {
                const e = y.length > 1;
                for (const n of r) {
                    const r = Object.keys(n).map(t => t + " = " + u(n[t])).join(" , ");
                    for (const o of y) {
                        const i = d(o, n, s);
                        if (i && p.push(R(r, i, e, o, n, s)), !e && null == t) {
                            const t = q(o, n, s);
                            t && p.push(t)
                        }
                    }
                }
            }
        } else if ("inequality" === o || "ineqSystem" === o) {
            const t = w[0] || "x";
            if ("any" === r) {
                if (y && 1 === y.length) {
                    const e = y[0];
                    p.push(S(["移项，化为标准形式：记 f(" + t + ") = " + I(e) + "，则原不等式即 f(" + t + ") " + c(e.op) + " 0。", "Rearrange into standard form: let f(" + t + ") = " + I(e) + "; the inequality becomes f(" + t + ") " + c(e.op) + " 0.", "移项化为标准形式 (Standard form)：记 f(" + t + ") = " + I(e) + "，原不等式即 f(" + t + ") " + c(e.op) + " 0。"]))
                }
                if (it && it.complete && y && 1 === w.length) {
                    const e = function(t, e, n, r) {
                        if (!n || !n.length) return null;
                        const o = Math.max(1, .5 * Math.abs(n[0]), .5 * Math.abs(n[n.length - 1])),
                            s = [n[0] - o];
                        for (let t = 0; t < n.length; t++) s.push(n[t]), t + 1 < n.length && s.push((n[t] + n[t + 1]) / 2);
                        return s.push(n[n.length - 1] + o), s.map(n => {
                            const o = {};
                            return o[e] = n, t.every(t => {
                                const e = d(t, o, r);
                                return e && e.ok
                            })
                        })
                    }(y, w[0], it.roots, s);
                    if (e && e.every(Boolean)) {
                        const e = it.roots.map(e => t + " = " + u(e)).join(" , ");
                        p.push(S([(1 === y.length ? "以方程 f(" + t + ") = 0 的根为分界点：" : "以各约束的临界点为分界点：") + e + "。", "Using the roots as boundaries: " + e + ".", "以根为分界点 (Boundaries)：" + e + "。"]));
                        for (const t of x(y, w[0], it.roots, i, s)) p.push(t)
                    }
                }
                p.push(S(["综上，无论 " + t + " 取何实数，代入后均成立，故原不等式（组）恒成立。", "In every part the condition holds, so it is true for all real values of " + t + ".", "综上 (All reals)：恒成立。"])), p.push(S(["因此解集为 " + h + "。", "Hence the solution set is " + h + ".", "因此解集为 (Solution set)：" + h + "。"]))
            } else {
                const t = M(h);
                if (1 === w.length && y && y.length && t.length)
                    if (L)
                        for (const t of L.lines) p.push(t);
                    else
                        for (const e of H(y, w[0], t, h, i, s)) p.push(e);
                else if (y && y.length > 1) {
                    const t = function(t, e) {
                        if (!t || t.length < 2) return null;
                        const n = e.slice().sort();
                        if (2 !== n.length || "x" !== n[0] || "y" !== n[1]) return null;
                        const r = {
                                "≤": "≥",
                                "≥": "≤",
                                "<": ">",
                                ">": "<",
                                "=": "=",
                                "≠": "≠"
                            },
                            o = t => "x^2+y^2" === t || "y^2+x^2" === t || "x²+y²" === t || "y²+x²" === t,
                            s = t => /^-?\d+(?:\.\d+)?$/.test(t) ? Number(t) : null;
                        let i = null;
                        const l = {},
                            a = [];
                        for (const e of t) {
                            const t = j(e.left),
                                n = j(e.right),
                                u = c(e.op),
                                f = t + " " + u + " " + n;
                            a.push(f);
                            const h = s(t),
                                p = s(n);
                            if (o(t) && null !== p && p > 0 && ("≤" === u || "<" === u)) {
                                if (i) return null;
                                i = {
                                    c: p,
                                    closed: "≤" === u,
                                    text: f
                                };
                                continue
                            }
                            if (o(n) && null !== h && h > 0 && ("≥" === u || ">" === u)) {
                                if (i) return null;
                                i = {
                                    c: h,
                                    closed: "≥" === u,
                                    text: f
                                };
                                continue
                            }
                            let m = null,
                                g = null;
                            if ("x" !== t && "y" !== t || 0 !== p ? "x" !== n && "y" !== n || 0 !== h || (m = n, g = r[u]) : (m = t, g = u), !m || "≥" !== g && "≤" !== g && ">" !== g && "<" !== g) return null;
                            if (l[m]) return null;
                            l[m] = {
                                axis: m,
                                dir: g,
                                strict: ">" === g || "<" === g,
                                text: f
                            }
                        }
                        if (!i || !l.x || !l.y) return null;
                        const f = "≥" === l.x.dir || ">" === l.x.dir,
                            h = "≥" === l.y.dir || ">" === l.y.dir,
                            p = Math.sqrt(i.c);
                        return {
                            circle: i,
                            hp: l,
                            texts: a,
                            quadrant: f ? h ? 1 : 4 : h ? 2 : 3,
                            radiusText: Number.isInteger(p) ? String(p) : "√" + u(i.c),
                            unit: 1 === i.c,
                            strictAxes: l.x.strict || l.y.strict
                        }
                    }(y, w);
                    if (t) {
                        for (const e of function(t, e) {
                                const n = t.circle.text,
                                    r = t.hp.x.text,
                                    o = t.hp.y.text,
                                    s = t.radiusText,
                                    i = U(t),
                                    u = "{(x,y) | " + t.texts.join(" , ") + "}",
                                    l = P(e),
                                    c = t.circle.closed ? ["（包括边界）", " (including the boundary)", "（含边界 / incl. boundary）"] : ["（不包括边界）", " (excluding the boundary)", "（不含边界 / excl. boundary）"],
                                    a = t.strictAxes ? ["（不包括坐标轴）", " (excluding the axes)", "（不含坐标轴 / excl. axes）"] : 1 === t.quadrant ? ["（包括坐标轴正半轴）", " (including the positive axes)", "（含坐标轴正半轴 / incl. positive axes）"] : ["（包括坐标轴）", " (including the axes)", "（含坐标轴 / incl. axes）"],
                                    f = t => {
                                        const e = function(t) {
                                            return "x" === t.axis ? "≥" === t.dir ? ["y 轴右侧或 y 轴上", "on or to the right of the y-axis", "y 轴右侧或轴上 (right of / on y-axis)"] : ">" === t.dir ? ["y 轴右侧（不含 y 轴）", "strictly to the right of the y-axis", "y 轴右侧、不含 y 轴 (right of y-axis)"] : "≤" === t.dir ? ["y 轴左侧或 y 轴上", "on or to the left of the y-axis", "y 轴左侧或轴上 (left of / on y-axis)"] : ["y 轴左侧（不含 y 轴）", "strictly to the left of the y-axis", "y 轴左侧、不含 y 轴 (left of y-axis)"] : "≥" === t.dir ? ["x 轴上方或 x 轴上", "on or above the x-axis", "x 轴上方或轴上 (above / on x-axis)"] : ">" === t.dir ? ["x 轴上方（不含 x 轴）", "strictly above the x-axis", "x 轴上方、不含 x 轴 (above x-axis)"] : "≤" === t.dir ? ["x 轴下方或 x 轴上", "on or below the x-axis", "x 轴下方或轴上 (below / on x-axis)"] : ["x 轴下方（不含 x 轴）", "strictly below the x-axis", "x 轴下方、不含 x 轴 (below x-axis)"]
                                        }(t);
                                        return S(["由不等式 " + t.text + " 可知，点 (x,y) 在 " + e[0] + "。", "From " + t.text + ", the point (x,y) lies " + e[1] + ".", "由不等式 " + t.text + " 可知 (From " + t.text + ")：点 (x,y) 在 " + e[2] + "。"])
                                    };
                                return [S(t.circle.closed ? ["由不等式 " + n + " 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 " + s + " 的圆内或圆上。", "From " + n + " and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies inside or on the circle centered at (0,0) with radius " + s + ".", "由不等式 " + n + " 及圆的定义 (Definition of circle)：点 (x,y) 在半径 " + s + " 的圆内或圆上 (inside or on)。"] : ["由不等式 " + n + " 及圆的定义（x²+y² 是点 (x,y) 到原点距离的平方）可知，点 (x,y) 在以原点 (0,0) 为圆心、半径为 " + s + " 的圆内（不含圆周）。", "From " + n + " and the definition of a circle (x²+y² is the squared distance to the origin), (x,y) lies strictly inside the circle centered at (0,0) with radius " + s + ".", "由不等式 " + n + " 及圆的定义 (Definition of circle)：点 (x,y) 在半径 " + s + " 的圆内、不含圆周 (strictly inside)。"]), f(t.hp.x), f(t.hp.y), S(["因此，同时满足 " + r + " 和 " + o + " 的点在" + B[t.quadrant][0] + a[0] + "。", "Therefore, points satisfying both " + r + " and " + o + " lie in " + B[t.quadrant][1] + a[1] + ".", "因此 (Therefore)：同时满足 " + r + " 和 " + o + " 的点在" + B[t.quadrant][0] + " (" + B[t.quadrant][1] + ")" + a[2] + "。"]), S(["再与 " + n + " 取交集，得不等式组的解集为：" + u, "Intersecting with " + n + " gives the solution set: " + u, "再与 " + n + " 取交集 (Intersect)，得解集 (solution set)：" + u]), S(["即" + i[0] + c[0] + "。", "That is, " + i[1] + c[1] + ".", "即 (That is)：" + i[0] + c[2] + "。"]), S(["其范围可表示为：" + l, "Its range can be written as: " + l, "其范围可表示为 (Range)：" + l])]
                            }(t, h)) p.push(e);
                        m = function(t, e) {
                            const n = U(t),
                                r = P(e);
                            return S(["原不等式组的解集为" + n[0] + (t.circle.closed ? "（含边界）" : "（不含边界）") + "，即 " + r + "。", "The solution set is " + n[1] + (t.circle.closed ? " (including the boundary)" : " (excluding the boundary)") + ", namely " + r + ".", "原不等式组的解集为 (Solution set)：" + n[0] + (t.circle.closed ? "（含边界）" : "（不含边界）") + "，即 " + r + "。"])
                        }(t, h)
                    } else
                        for (const t of function(t, e, n) {
                                const r = t.map(t => j(t.left) + " " + c(t.op) + " " + j(t.right)),
                                    o = e.length ? e.join(",") : "x,y",
                                    s = "{(" + o + ") | " + r.join(" , ") + "}",
                                    i = P(n),
                                    u = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"],
                                    l = [S(["解此不等式组，(" + o + ") 须同时满足下列 " + t.length + " 个约束：", "To solve the system, (" + o + ") must satisfy all " + t.length + " constraints below:", "解此不等式组 (System)：(" + o + ") 须同时满足下列约束。"])];
                                return r.forEach((e, n) => {
                                    const r = t[n],
                                        o = {
                                            "≤": ["不超过", "is at most"],
                                            "≥": ["不小于", "is at least"],
                                            "<": ["小于", "is less than"],
                                            ">": ["大于", "is greater than"],
                                            "=": ["等于", "equals"],
                                            "≠": ["不等于", "is not equal to"]
                                        } [c(r.op)] || ["满足", "satisfies"],
                                        s = j(r.left),
                                        i = j(r.right),
                                        a = u[n] || n + 1 + ".";
                                    l.push(S(["由不等式 " + a + " " + e + " 可知：" + s + " " + o[0] + " " + i + "。", "From " + a + " " + e + ": " + s + " " + o[1] + " " + i + ".", "由不等式 " + a + " " + e + " 可知 (From)：" + s + " " + o[0] + " " + i + "。"]))
                                }), l.push(S(["同时满足上述各约束，取它们对应区域的交集，得解集：" + s, "Satisfying all constraints at once means taking their intersection; the solution set is: " + s, "取各约束的交集 (Intersect)，得解集 (solution set)：" + s])), l.push(S(["即各约束的公共部分，其范围可表示为：" + i, "That is the common part of all constraints; its range can be written as: " + i, "即公共部分 (Common part)，其范围可表示为 (Range)：" + i])), l
                            }(y, w, h)) p.push(t)
                } else y && y.length && p.push(S(["原不等式（组）的约束条件为：" + y.map(F).join(" ; "), "The constraints are: " + y.map(F).join(" ; "), "约束条件 (Constraints)：" + y.map(F).join(" ; ")])), p.push(i.union + h)
            }
        } else "error" === o && p.push(i.undef);
        const ut = A(o, r, h, g);
        return ut && p.push(ut), p.push(i.answer + (m || _(o, r, h, g))), p.join("\n")
    }

    function ot(t, n, r, o) {
        const s = String(null == t ? "" : t).trim(),
            i = String(null == n ? "" : n).trim(),
            u = function(t, e, n) {
                return "error" === n ? "error" : "empty" === n || "any" === n || "interval" === n ? /[,，]/.test(t) ? "ineqSystem" : "inequality" : "polynomial" === n ? "polynomial" : "boolean" === n ? "comparison" : /[<><≤≥≦≧＜＞≠]/.test(t) || /(?:<=|>=|!=)/.test(t) ? /[,，]/.test(t) ? "ineqSystem" : "inequality" : "solution" === n || /[=＝]/.test(t) ? -1 !== String(e).indexOf("kπ") ? "trigEquation" : /[,，]/.test(t) ? "equationSystem" : "equation" : "arithmetic"
            }(s, i, r),
            l = e("题目：", "Problem: ", "题目 (Problem)：") + s;
        let c;
        try {
            c = rt(s, i, r, u, o)
        } catch (t) {
            if ("empty" === r) c = W(i, "x", u, r, null).join("\n");
            else {
                const t = A(u, r, i, null) || "∴ " + i;
                c = e("解：", "Solution: ", "解 (Solution)：") + s + "\n" + t + "\n" + e("答：", "Answer: ", "答 (Answer)：") + _(u, r, i, null)
            }
        }
        return l + "\n" + c
    }

    function st(t) {
        return /^(?:[?]|[a-df-zA-Z])$/.test(String(null == t ? "" : t).trim())
    }

    function it(t) {
        const e = String(null == t ? "" : t).trim();
        return "*" === e || "all" === e.toLowerCase() || "全部" === e
    }

    function ut(t) {
        let e = "",
            n = 0;
        for (; n < t.length;) {
            if (t.startsWith("sqrt(", n)) {
                e += "√(", n += 5;
                continue
            }
            if (t.startsWith("abs(", n)) {
                let r = 1,
                    o = n + 4;
                for (; o < t.length && r > 0;) "(" === t[o] ? r++ : ")" === t[o] && r--, o++;
                if (0 === r) {
                    e += "|" + ut(t.slice(n + 4, o - 1)) + "|", n = o;
                    continue
                }
            }
            let r = !1;
            for (const [o, s, i] of [
                    ["ceil", "⌈", "⌉"],
                    ["floor", "⌊", "⌋"]
                ])
                if (t.startsWith(o + "(", n)) {
                    const u = n + o.length + 1;
                    let l = 1,
                        c = u;
                    for (; c < t.length && l > 0;) "(" === t[c] ? l++ : ")" === t[c] && l--, c++;
                    0 === l && (e += s + ut(t.slice(u, c - 1)) + i, n = c, r = !0);
                    break
                } r || (e += t[n], n++)
        }
        return e
    }
    const lt = new Set(["∅", "{}", "ø", "无解", "无实数解", "空集", "恒假", "no solution", "no real solution", "empty set"]);
    let ct = null,
        at = !1,
        ft = null,
        ht = null,
        pt = 0;

    function mt() {
        ft = Object.create(null), ht = Object.create(null), pt = 0
    }

    function gt(t) {
        ft || mt();
        const e = "SCR(" + t + ")";
        if (ht[e]) return ht[e];
        const n = "scrv" + function(t) {
            let e = "";
            do {
                e = String.fromCharCode(97 + t % 26) + e, t = Math.floor(t / 26) - 1
            } while (t >= 0);
            return e
        }(pt++);
        return ht[e] = n, ft[n] = e, n
    }

    function bt(t) {
        if ("string" != typeof t || !ft) return t;
        let e = t;
        for (const t in ft) {
            if ("?" === t) continue;
            const n = ft[t],
                r = new RegExp("\\b" + t + "\\b", "g");
            e = e.replace(r, (t, r) => r >= 4 && "SCR(" === e.slice(r - 4, r) ? t : n)
        }
        return e = e.replace(/(\d|\))\*SCR\(/g, "$1SCR("), e
    }

    function Nt(e) {
        return /SCR\s*\(/i.test(e) ? e.replace(/(^|[^A-Za-z])SCR\s*\(([^()]*)\)/gi, (e, n, r) => {
            const o = function(e) {
                const n = String(null == e ? "" : e).trim();
                if ("" === n) return null;
                let r = null;
                try {
                    r = void 0 !== t && t.vm || null
                } catch (t) {
                    r = null
                }
                if (!r || !r.runtime) return null;
                const o = "function" == typeof r.runtime.getTargetForStage ? r.runtime.getTargetForStage() : null,
                    s = ct || r.editingTarget || ("function" == typeof r.runtime.getEditingTarget ? r.runtime.getEditingTarget() : null),
                    i = [];
                s && i.push(s), o && o !== s && i.push(o);
                for (const t of i)
                    if (t && t.variables)
                        for (const e in t.variables) {
                            const r = t.variables[e];
                            if (r && r.name === n) {
                                const t = Number(r.value);
                                return Number.isFinite(t) ? t : null
                            }
                        }
                return null
            }(r);
            return n + ("number" == typeof o && Number.isFinite(o) ? "(" + String(o) + ")" : gt(String(null == r ? "" : r).trim()))
        }) : e
    }

    function yt(t) {
        const e = (t, e) => function(t, e) {
                const n = [];
                let r = 0,
                    o = "";
                for (let s = 0; s < t.length; s++) {
                    const i = t[s];
                    "(" === i ? (r++, o += i) : ")" === i ? (r--, o += i) : i === e && 0 === r ? (n.push(o.trim()), o = "") : o += i
                }
                return n.push(o.trim()), n
            }(t, e).filter(t => "" !== t),
            n = t => {
                const e = String(t).trim();
                return "%" === e.charAt(e.length - 1) ? Number(e.slice(0, -1)) / 100 : Number(e)
            },
            r = e(t, ";");
        let o = [],
            s = [];
        if (r.length > 1)
            if (2 === r.length) {
                const t = e(r[0], ","),
                    i = e(r[1], ",");
                if (t.length === i.length && t.length >= 1 && i.every(t => {
                        const e = n(t);
                        return Number.isFinite(e) && e >= 0 && e <= 1
                    }) && Math.abs(i.reduce((t, e) => t + n(e), 0) - 1) < 1e-9) o = t, s = i;
                else {
                    if (2 !== t.length || 2 !== i.length) return null;
                    o = [t[0], i[0]], s = [t[1], i[1]]
                }
            } else
                for (const t of r) {
                    const n = e(t, ",");
                    if (2 !== n.length) return null;
                    o.push(n[0]), s.push(n[1])
                } else {
                    const n = e(t, ",");
                    if (2 !== n.length) return null;
                    const r = t => {
                            const e = t.trim();
                            return "(" === e.charAt(0) && ")" === e.charAt(e.length - 1) ? e.slice(1, -1) : null
                        },
                        i = r(n[0]),
                        u = r(n[1]);
                    if (null === i || null === u) return null;
                    o = e(i, ","), s = e(u, ",")
                }
        if (!o.length || o.length !== s.length) return null;
        const i = [];
        for (let t = 0; t < o.length; t++) i.push(o[t], s[t]);
        return i.join(",")
    }

    function dt(t) {
        const e = [];
        let n = 0;
        for (; n < t.length;) {
            if ("E" === t[n]) {
                let r = n + 1;
                for (; r < t.length && (" " === t[r] || "\t" === t[r]);) r++;
                if (r < t.length && "(" === t[r]) {
                    let o = 0,
                        s = -1;
                    for (let e = r; e < t.length; e++)
                        if ("(" === t[e]) o++;
                        else if (")" === t[e] && (o--, 0 === o)) {
                        s = e;
                        break
                    }
                    if (s > 0) {
                        const o = t.slice(r + 1, s),
                            i = yt(o);
                        if (null !== i) {
                            const t = -1 !== o.indexOf("%");
                            e.push((t ? "expectcalcp(" : "expectcalc(") + i + ")"), n = s + 1;
                            continue
                        }
                    }
                }
            }
            e.push(t[n]), n++
        }
        return e.join("")
    }

    function Mt(t) {
        const e = t,
            n = [];
        let r = 0;
        for (; r < e.length;) {
            let t = null,
                o = null;
            if ("⌈" === e[r] ? (t = "ceil", o = "⌉") : "⌊" === e[r] && (t = "floor", o = "⌋"), null !== t) {
                let s = 1,
                    i = -1;
                for (let t = r + 1; t < e.length; t++)
                    if (e[t] === e[r]) s++;
                    else if (e[t] === o && (s--, 0 === s)) {
                    i = t;
                    break
                }
                if (i > r) {
                    n.push(t + "(" + Mt(e.slice(r + 1, i)) + ")"), r = i + 1;
                    continue
                }
            }
            n.push(e[r]), r++
        }
        return n.join("")
    }

    function xt(t) {
        return Nt(function(t) {
            const e = t => !!t && /[0-9a-zA-Zπ∞?.)]/.test(t);
            let n = t;
            if (t.indexOf("|") >= 0) {
                const r = [];
                let o = 0,
                    s = "";
                for (let n = 0; n < t.length; n++) {
                    const i = t[n];
                    "|" !== i ? (r.push(i), /\s/.test(i) || (s = i)) : (o > 0 && e(s) ? (r.push(")"), o--) : (r.push("abs("), o++), s = i)
                }
                if (0 !== o) return t;
                n = r.join("")
            }
            if (n.indexOf("√") < 0) return n;
            const r = [];
            for (let t = 0; t < n.length; t++) {
                if ("√" !== n[t]) {
                    r.push(n[t]);
                    continue
                }
                let e = t + 1;
                for (; e < n.length && /\s/.test(n[e]);) e++;
                if ("(" === n[e]) {
                    r.push("sqrt");
                    continue
                }
                if (e >= n.length) {
                    r.push("sqrt");
                    continue
                }
                let o = e;
                if ("-" !== n[o] && "+" !== n[o] || o++, "(" === n[o]) {
                    let t = 0;
                    for (; o < n.length;) {
                        if ("(" === n[o]) t++;
                        else if (")" === n[o]) {
                            if (t--, o++, 0 === t) break;
                            continue
                        }
                        o++
                    }
                } else if (/[0-9.]/.test(n[o] || "")) {
                    for (; o < n.length && /[0-9.]/.test(n[o]);) o++;
                    if (("e" === n[o] || "E" === n[o]) && /[0-9+\-]/.test(n[o + 1] || ""))
                        for (o += 2; o < n.length && /[0-9]/.test(n[o]);) o++
                } else {
                    for (; o < n.length && /[a-zA-Zπ∞]/.test(n[o]);) o++;
                    if ("(" === n[o]) {
                        let t = 0;
                        for (; o < n.length;) {
                            if ("(" === n[o]) t++;
                            else if (")" === n[o]) {
                                if (t--, o++, 0 === t) break;
                                continue
                            }
                            o++
                        }
                    }
                }
                o > e ? (r.push("sqrt(" + n.slice(e, o) + ")"), t = o - 1) : r.push("sqrt")
            }
            return r.join("")
        }(dt(Mt(function(t) {
            return t.replace(/(\d+(?:\.\d+)?)\s*°/g, "($1*π/180)").replace(/(\d+(?:\.\d+)?)\s*deg\b/gi, "($1*π/180)")
        }(String(t)).replace(/[\(（［【｛\[{]/g, "(").replace(/[\)）］】｝\]\}]/g, ")").replace(/[×]/g, "*").replace(/[÷]/g, "/").replace(/[＋]/g, "+").replace(/[−–—]/g, "-").replace(/[＝]/g, "=").replace(/[？]/g, "?").replace(/[＜]/g, "<").replace(/[＞]/g, ">").replace(/[≤≦]/g, "<=").replace(/[≥≧]/g, ">=").replace(/[≠]/g, "!=").replace(/[＾]/g, "^").replace(/[０-９]/g, t => String.fromCharCode(t.charCodeAt(0) - 65248)).replace(/[；;]/g, ";").replace(/[，,]/g, ",").replace(/[％%]/g, "%").replace(/[｜∣]/g, "|")))))
    }

    function vt(t) {
        return !!Object.prototype.hasOwnProperty.call(zt, t) || (!!Object.prototype.hasOwnProperty.call(Lt, t) || (!!(ft && /^scrv[a-z]+$/.test(t) && Object.prototype.hasOwnProperty.call(ft, t)) || t.length > 1 && Object.prototype.hasOwnProperty.call(St, t)))
    }

    function Et(t) {
        const e = [],
            n = t.length;
        let r = 0;
        for (; r < n;) {
            const o = t[r];
            if (" " !== o && "\t" !== o && "\n" !== o && "\r" !== o && "\f" !== o) {
                if (o >= "0" && o <= "9" || "." === o) {
                    let o = r;
                    for (; o < n && (t[o] >= "0" && t[o] <= "9" || "." === t[o]);) o++;
                    if (o < n && ("e" === t[o] || "E" === t[o])) {
                        let e = o + 1;
                        if (e < n && ("+" === t[e] || "-" === t[e]) && e++, e < n && t[e] >= "0" && t[e] <= "9") {
                            for (e++; e < n && t[e] >= "0" && t[e] <= "9";) e++;
                            o = e
                        }
                    }
                    const s = t.slice(r, o);
                    let i = Number(s);
                    if (!isFinite(i)) throw new Error("bad number: " + s);
                    o < n && "%" === t[o] && (o++, i /= 100), e.push({
                        t: "num",
                        v: i
                    }), r = o;
                    continue
                }
                if ("(" !== o && ")" !== o && "+" !== o && "-" !== o && "*" !== o && "/" !== o && "^" !== o && "=" !== o && "?" !== o && "," !== o) {
                    if ("<" !== o && ">" !== o) {
                        if ("!" === o) {
                            if ("=" === t[r + 1]) {
                                e.push({
                                    t: "!="
                                }), r += 2;
                                continue
                            }
                            throw new Error("unexpected character: !")
                        }
                        if (o >= "a" && o <= "z" || o >= "A" && o <= "Z" || "π" === o || "∞" === o) {
                            let o = r;
                            for (; o < n && (t[o] >= "a" && t[o] <= "z" || t[o] >= "A" && t[o] <= "Z" || "π" === t[o] || "∞" === t[o]);) o++;
                            const s = t.slice(r, o);
                            if (vt(s)) e.push({
                                t: "id",
                                v: s
                            });
                            else
                                for (const t of s) e.push({
                                    t: "id",
                                    v: t
                                });
                            r = o;
                            continue
                        }
                        throw new Error("unexpected character: " + o)
                    }
                    if ("=" === t[r + 1]) {
                        e.push({
                            t: o + "="
                        }), r += 2;
                        continue
                    }
                    e.push({
                        t: o
                    }), r++
                } else e.push({
                    t: o
                }), r++
            } else r++
        }
        return function(t) {
            const e = t => !!t && ("num" === t.t || "id" === t.t || ")" === t.t || "?" === t.t),
                n = t => !!t && ("num" === t.t || "id" === t.t || "(" === t.t || "?" === t.t),
                r = [];
            for (let o = 0; o < t.length; o++) {
                const s = o > 0 ? t[o - 1] : null,
                    i = t[o];
                if (s && e(s) && n(i)) {
                    "id" === s.t && "(" === i.t && (Object.prototype.hasOwnProperty.call(zt, s.v) || Object.prototype.hasOwnProperty.call(Lt, s.v)) || r.push({
                        t: "*"
                    })
                }
                r.push(i)
            }
            return r
        }(e)
    }

    function kt(t) {
        const e = [];
        for (let n = 0; n < t.length; n++) {
            const r = t[n],
                o = ["<", ">", "<=", ">=", "!="];
            "-" === r.t && (0 === n || o.includes(t[n - 1].t) || ["+", "-", "*", "/", "(", "^", ",", "="].includes(t[n - 1].t)) ? e.push({
                t: "u-"
            }) : e.push(r)
        }
        return e
    }
    const St = {
        "π": Math.PI,
        pi: Math.PI,
        e: Math.E,
        "∞": 1 / 0,
        inf: 1 / 0,
        i: {
            re: 0,
            im: 1
        }
    };

    function wt(t) {
        return !!t && "object" == typeof t && "number" == typeof t.re && "number" == typeof t.im
    }

    function Ot(t) {
        return wt(t) ? t : {
            re: "number" == typeof t ? t : NaN,
            im: 0
        }
    }

    function At(t, e) {
        const n = Gt(t),
            r = Gt(e);
        return 0 === r ? n : {
            re: n,
            im: r
        }
    }

    function Tt(t, e) {
        return t = Ot(t), e = Ot(e), At(t.re * e.re - t.im * e.im, t.re * e.im + t.im * e.re)
    }

    function Rt(t, e) {
        t = Ot(t);
        const n = (e = Ot(e)).re * e.re + e.im * e.im;
        return 0 !== n && Number.isFinite(n) ? At((t.re * e.re + t.im * e.im) / n, (t.im * e.re - t.re * e.im) / n) : NaN
    }

    function qt(t) {
        return t = Ot(t), Math.hypot(t.re, t.im)
    }

    function Ft(t) {
        return t = Ot(t), Math.atan2(t.im, t.re)
    }

    function jt(t) {
        t = Ot(t);
        const e = Math.exp(t.re);
        return Number.isFinite(e) ? At(e * Math.cos(t.im), e * Math.sin(t.im)) : NaN
    }

    function Pt(t) {
        const e = qt(t = Ot(t));
        return Number.isFinite(e) && 0 !== e ? At(Math.log(e), Ft(t)) : NaN
    }

    function Bt(t) {
        t = Ot(t);
        const e = Math.sqrt(qt(t)),
            n = Ft(t) / 2;
        return At(e * Math.cos(n), e * Math.sin(n))
    }

    function Ut(t) {
        return t = Ot(t), At(Math.sin(t.re) * Math.cosh(t.im), Math.cos(t.re) * Math.sinh(t.im))
    }

    function It(t) {
        return t = Ot(t), At(Math.cos(t.re) * Math.cosh(t.im), -Math.sin(t.re) * Math.sinh(t.im))
    }

    function Ct(t, e, n) {
        return "+" === n ? function(t, e) {
            return t = Ot(t), e = Ot(e), At(t.re + e.re, t.im + e.im)
        }(t, e) : "-" === n ? function(t, e) {
            return t = Ot(t), e = Ot(e), At(t.re - e.re, t.im - e.im)
        }(t, e) : "*" === n ? Tt(t, e) : "/" === n ? Rt(t, e) : NaN
    }

    function Vt(t) {
        if (!wt(t)) return u(t);
        let e = Gt(t.re),
            n = Gt(t.im);
        if (Number.isNaN(e) || Number.isNaN(n)) return "NaN";
        if (Math.abs(e) < 1e-9 && (e = 0), Math.abs(n) < 1e-9 && (n = 0), 0 === n) return u(e);
        const r = n < 0 ? "-" : "+",
            o = Math.abs(n),
            s = (1 === o ? "" : u(o)) + "i";
        return 0 === e ? (n < 0 ? "-" : "") + s : u(e) + r + s
    }
    const zt = {
            sqrt: t => {
                if (!Array.isArray(t) || 1 !== t.length) return NaN;
                const e = t[0];
                return wt(e) ? Bt(e) : "number" != typeof e || Number.isNaN(e) ? NaN : e < 0 ? Bt(e) : Math.sqrt(e)
            },
            abs: t => {
                if (!Array.isArray(t) || 1 !== t.length) return NaN;
                const e = t[0];
                return wt(e) ? qt(e) : "number" != typeof e || Number.isNaN(e) ? NaN : Math.abs(e)
            },
            ceil: t => !Array.isArray(t) || 1 !== t.length || Number.isNaN(t[0]) ? NaN : Math.ceil(t[0]),
            floor: t => !Array.isArray(t) || 1 !== t.length || Number.isNaN(t[0]) ? NaN : Math.floor(t[0]),
            sin: t => {
                if (!Array.isArray(t) || 1 !== t.length) return NaN;
                const e = t[0];
                if (wt(e)) return Ut(e);
                if (!Number.isFinite(e)) return NaN;
                const n = Math.sin(e);
                return Number.isFinite(n) ? n : NaN
            },
            cos: t => {
                if (!Array.isArray(t) || 1 !== t.length) return NaN;
                const e = t[0];
                if (wt(e)) return It(e);
                if (!Number.isFinite(e)) return NaN;
                const n = Math.cos(e);
                return Number.isFinite(n) ? n : NaN
            },
            tan: t => {
                if (!Array.isArray(t) || 1 !== t.length) return NaN;
                const e = t[0];
                if (wt(e)) {
                    const t = It(e);
                    return qt(t) < 1e-12 ? NaN : Rt(Ut(e), t)
                }
                if (!Number.isFinite(e)) return NaN;
                if (Math.abs(Math.cos(e)) < 1e-12) return NaN;
                const n = Math.tan(e);
                return Number.isFinite(n) ? n : NaN
            },
            log: t => {
                if (!Array.isArray(t) || t.length < 1 || t.length > 2) return NaN;
                const e = t[0],
                    n = 2 === t.length ? t[1] : 10;
                if (wt(e) || wt(n)) {
                    const t = Pt(e),
                        r = Pt(n);
                    return "number" == typeof t && Number.isNaN(t) || ("number" == typeof r && Number.isNaN(r) || qt(r) < 1e-12) ? NaN : Rt(t, r)
                }
                if (!Number.isFinite(e) || !Number.isFinite(n)) return NaN;
                if (e <= 0 || n <= 0 || Math.abs(n - 1) < 1e-12) return NaN;
                const r = Math.log(e) / Math.log(n);
                return Number.isFinite(r) ? r : NaN
            },
            exp: t => !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : jt(t[0]),
            ln: t => !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : Pt(t[0]),
            conj: t => {
                return !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : At((e = Ot(e = t[0])).re, -e.im);
                var e
            },
            arg: t => !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : Ft(t[0]),
            re: t => !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : Gt(Ot(t[0]).re),
            im: t => !Array.isArray(t) || 1 !== t.length || "number" != typeof t[0] && !wt(t[0]) ? NaN : Gt(Ot(t[0]).im),
            expectcalc: t => {
                if (!Array.isArray(t) || t.length < 2 || t.length % 2 != 0) return NaN;
                let e = 0,
                    n = 0;
                for (let r = 0; r < t.length; r += 2) {
                    const o = t[r],
                        s = t[r + 1];
                    if (!Number.isFinite(o) || !Number.isFinite(s)) return NaN;
                    if (s < 0 || s > 1) return NaN;
                    e += o * s, n += s
                }
                return Math.abs(n - 1) > 1e-9 ? NaN : Number.isFinite(e) ? e : NaN
            },
            expectcalcp: t => {
                const e = zt.expectcalc(t);
                return Number.isFinite(e) && (at = !0), e
            }
        },
        Lt = Object.create(null);

    function $t(t) {
        const e = String(null == t ? "" : t).trim();
        return !!/^[A-Za-z]{1,16}$/.test(e) && (!Object.prototype.hasOwnProperty.call(zt, e) && !Object.prototype.hasOwnProperty.call(St, e))
    }

    function Zt(t, e) {
        if (Object.prototype.hasOwnProperty.call(zt, t)) return zt[t];
        const n = e && e.funcs && e.funcs[t] || Lt[t];
        return n ? function(t, e) {
            return function(n) {
                if (!Array.isArray(n) || n.length !== t.params.length) return NaN;
                const r = (e && e.__ufDepth || 0) + 1;
                if (r > 16) return NaN;
                const o = e ? Object.create(e) : {},
                    s = Object.assign({}, e && e.unknowns || {});
                let i;
                t.params.forEach((t, e) => {
                    s[t] = n[e]
                }), o.unknowns = s, o.__ufDepth = r;
                try {
                    i = We(t.body, o)
                } catch (t) {
                    return NaN
                }
                return "number" == typeof i && Number.isFinite(i) ? i : NaN
            }
        }(n, e) : null
    }

    function Dt(t, e) {
        return t + "(" + e.params.join(",") + ")=" + e.body
    }

    function Xt(t, e) {
        let n = 0;
        const r = () => t[n],
            o = () => t[n++];

        function s() {
            let t = i();
            for (; r() && ("+" === r().t || "-" === r().t);) {
                const e = o().t;
                t = Ct(t, i(), e)
            }
            return t
        }

        function i() {
            let t = u();
            for (; r() && ("*" === r().t || "/" === r().t);) {
                const e = o().t;
                t = Ct(t, u(), e)
            }
            return t
        }

        function u() {
            const t = r();
            if (!t) throw new Error("unexpected end of expression");
            return "u-" === t.t ? (o(), At(-(n = Ot(n = u())).re, -n.im)) : "+" === t.t ? (o(), u()) : function() {
                const t = function() {
                    const t = r();
                    if (!t) throw new Error("unexpected end of expression");
                    if ("(" === t.t) {
                        o();
                        const t = s(),
                            e = o();
                        if (!e || ")" !== e.t) throw new Error("missing right parenthesis");
                        return t
                    }
                    if ("id" === t.t) {
                        const t = o().v,
                            n = r();
                        if (n && "(" === n.t) {
                            o();
                            const n = [s()];
                            for (; r() && "," === r().t;) o(), n.push(s());
                            const i = o();
                            if (!i || ")" !== i.t) throw new Error("missing ) in " + t);
                            const u = Zt(t, e);
                            if (!u) throw new Error("unknown function: " + t);
                            return u(n)
                        }
                        if (Object.prototype.hasOwnProperty.call(St, t)) return St[t];
                        if (e && e.unknowns && Object.prototype.hasOwnProperty.call(e.unknowns, t)) return Number(e.unknowns[t]);
                        throw new Error("unknown identifier: " + t)
                    }
                    if ("num" === t.t) return o(), t.v;
                    throw new Error("unexpected token")
                }();
                if (r() && "^" === r().t) return o(),
                    function(t, e) {
                        if (t = Ot(t), e = Ot(e), 0 === t.im && 0 === e.im && t.re >= 0) return Math.pow(t.re, e.re);
                        const n = Pt(t);
                        return "number" == typeof n && Number.isNaN(n) ? NaN : jt(Tt(e, n))
                    }(t, u());
                return t
            }();
            var n
        }
        if (0 === t.length) throw new Error("empty expression");
        const l = s();
        if (n < t.length) throw new Error("trailing tokens");
        return l
    }

    function Gt(t) {
        return wt(t) ? At(Gt(t.re), Gt(t.im)) : Number.isFinite(t) && !Number.isInteger(t) ? Math.round(1e12 * t) / 1e12 : t
    }

    function Ht(t, e) {
        return t === e || Math.abs(t - e) < 1e-9
    }

    function _t(t, e) {
        return !Object.prototype.hasOwnProperty.call(zt, t) && (!Object.prototype.hasOwnProperty.call(Lt, t) && (!Object.prototype.hasOwnProperty.call(St, t) && !(e && e.unknowns && Object.prototype.hasOwnProperty.call(e.unknowns, t))))
    }

    function Wt(t) {
        const e = ["<", ">", "<=", ">=", "!=", "="],
            n = [];
        let r = 0,
            o = [];
        for (const e of t) "(" === e.t ? r++ : ")" === e.t && r--, "," === e.t && 0 === r ? (n.push(o), o = []) : o.push(e);
        n.push(o);
        const s = [];
        for (const t of n) {
            const n = [];
            let r = 0;
            for (let o = 0; o < t.length; o++) {
                const s = t[o];
                "(" === s.t ? r++ : ")" === s.t ? r-- : 0 === r && e.includes(s.t) && n.push({
                    idx: o,
                    op: s.t
                })
            }
            if (0 === n.length) return null;
            const o = [];
            let i = 0;
            for (const e of n) o.push(t.slice(i, e.idx)), i = e.idx + 1;
            o.push(t.slice(i));
            for (let t = 0; t < n.length; t++) s.push({
                left: o[t],
                right: o[t + 1],
                op: n[t].op
            })
        }
        return s
    }

    function Yt(t, e) {
        const n = [],
            r = new Set,
            o = t => {
                r.has(t) || (r.add(t), n.push(t))
            };
        for (const n of t)
            for (const t of n.left.concat(n.right)) "?" === t.t ? o("?") : "id" === t.t && _t(t.v, e) && o(t.v);
        return n
    }

    function Kt(t) {
        return {
            terms: [{
                c: t,
                v: {}
            }]
        }
    }

    function Qt(t) {
        const e = {};
        return e[t] = 1, {
            terms: [{
                c: 1,
                v: e
            }]
        }
    }

    function Jt(t) {
        return t.terms.every(t => 0 === Object.keys(t.v).length)
    }

    function te(t) {
        return t.terms.reduce((t, e) => t + e.c, 0)
    }

    function ee(t) {
        let e = 0;
        for (const n in t) e += t[n];
        return e
    }

    function ne(t) {
        const e = Object.keys(t).sort();
        return 0 === e.length ? "" : e.map(e => e + (1 === t[e] ? "" : "^" + t[e])).join("*")
    }

    function re(t, e) {
        const n = {};
        for (const e in t) n[e] = (n[e] || 0) + t[e];
        for (const t in e) n[t] = (n[t] || 0) + e[t];
        return n
    }

    function oe(t) {
        const e = new Map;
        for (const n of t) {
            if (0 === n.c) continue;
            const t = ne(n.v),
                r = e.get(t);
            void 0 === r ? e.set(t, {
                c: n.c,
                v: n.v
            }) : r.c += n.c
        }
        const n = [];
        for (const t of e.values()) 0 !== t.c && n.push(t);
        return n
    }

    function se(t, e) {
        return {
            terms: oe(t.terms.concat(e.terms))
        }
    }

    function ie(t) {
        return {
            terms: t.terms.map(t => ({
                c: -t.c,
                v: t.v
            }))
        }
    }

    function ue(t, e) {
        return se(t, ie(e))
    }

    function le(t, e) {
        const n = [];
        for (const r of t.terms)
            for (const t of e.terms) n.push({
                c: r.c * t.c,
                v: re(r.v, t.v)
            });
        return {
            terms: oe(n)
        }
    }

    function ce(t, e, n, r) {
        let o = 0;
        const s = () => t[o],
            i = () => t[o++];

        function u() {
            let t = l();
            for (; s() && ("+" === s().t || "-" === s().t);) {
                const e = i().t,
                    n = l();
                t = "+" === e ? se(t, n) : ue(t, n)
            }
            return t
        }

        function l() {
            let t = c();
            for (; s() && ("*" === s().t || "/" === s().t);) {
                const e = i().t,
                    n = c();
                if ("*" === e) t = le(t, n);
                else {
                    if (!Jt(n)) throw new Error("not a polynomial: divide by variable");
                    const e = te(n);
                    if (0 === e) throw new Error("divide by zero");
                    t = {
                        terms: oe(t.terms.map(t => ({
                            c: t.c / e,
                            v: t.v
                        })))
                    }
                }
            }
            return t
        }

        function c() {
            const t = s();
            if (!t) throw new Error("unexpected end");
            return "u-" === t.t ? (i(), ie(c())) : "+" === t.t ? (i(), c()) : function() {
                const t = function() {
                    const t = s();
                    if (!t) throw new Error("unexpected end");
                    if ("(" === t.t) {
                        i();
                        const t = u(),
                            e = i();
                        if (!e || ")" !== e.t) throw new Error("missing )");
                        return t
                    }
                    if ("id" === t.t) {
                        const t = i().v,
                            o = s();
                        if (o && "(" === o.t) {
                            i();
                            const o = [u()];
                            for (; s() && "," === s().t;) i(), o.push(u());
                            const l = i();
                            if (!l || ")" !== l.t) throw new Error("missing ) in " + t);
                            const c = Zt(t, e);
                            if (!c) throw new Error("unknown function: " + t);
                            if (o.every(Jt)) return Kt(c(o.map(te)));
                            if (r) {
                                return Qt(t + "(" + o.map(t => ae(t, n)).join(",") + ")")
                            }
                            throw new Error("not a polynomial: function of variable")
                        }
                        return !n || "π" !== t && "pi" !== t ? Object.prototype.hasOwnProperty.call(St, t) ? Kt(St[t]) : e && e.unknowns && Object.prototype.hasOwnProperty.call(e.unknowns, t) ? Kt(Number(e.unknowns[t])) : Qt(t) : Qt("π")
                    }
                    if ("num" === t.t) return i(), Kt(t.v);
                    throw new Error("unexpected token: " + t.t)
                }();
                if (s() && "^" === s().t) {
                    i();
                    const e = c();
                    if (!Jt(e) || !Number.isInteger(te(e)) || te(e) < 0) throw new Error("not a polynomial: non-integer power");
                    return function(t, e) {
                        if (!Number.isInteger(e) || e < 0) throw new Error("non-integer power");
                        let n = Kt(1);
                        for (let r = 0; r < e; r++) n = le(n, t);
                        return n
                    }(t, te(e))
                }
                return t
            }()
        }
        if (0 === t.length) throw new Error("empty expression");
        return u()
    }

    function ae(t, e) {
        let n = oe(t.terms);
        if (0 === n.length) return "0";
        n.sort((t, e) => {
            const n = ee(t.v),
                r = ee(e.v);
            if (n !== r) return r - n;
            const o = ne(t.v),
                s = ne(e.v);
            return o < s ? 1 : o > s ? -1 : 0
        });
        const r = [];
        return n.forEach((t, n) => {
            const o = t.c < 0,
                s = Math.abs(t.c),
                i = Object.keys(t.v).sort();
            let u;
            if (e && 1 === i.length && "π" === i[0] && 1 === t.v["π"]) u = function(t) {
                if (!Number.isFinite(t)) return fe(t) + "*π";
                if (t < 1e-12) return "0";
                const e = Ge(t, 1e-8) || {
                        p: Math.round(1e12 * t) / 1e12,
                        q: 1
                    },
                    {
                        p: n,
                        q: r
                    } = e;
                return 1 === r ? 1 === n ? "π" : fe(n) + "π" : 1 === n ? "π/" + r : n + "π/" + r
            }(s);
            else if (0 === i.length) u = fe(s);
            else {
                const e = i.map(e => e + (1 === t.v[e] ? "" : "^" + t.v[e])).join("*");
                u = 1 === s ? e : fe(s) + "*" + e
            }
            const l = 0 === n ? o ? "-" : "" : o ? " - " : " + ";
            r.push(l + u)
        }), r.join("")
    }

    function fe(t) {
        return Number.isFinite(t) ? String(Gt(t)) : String(t)
    }

    function he(t, e, n, r) {
        return Xt(t.map(t => "?" === r ? "?" === t.t ? {
            t: "num",
            v: e
        } : t : "id" === t.t && t.v === r ? {
            t: "num",
            v: e
        } : t), n)
    }

    function pe(t, e) {
        let n = e;
        for (let e = 0; e < 300; e++) {
            const e = t(n);
            if (!Number.isFinite(e)) return null;
            if (Math.abs(e) < 1e-13) return n;
            const r = 1e-7,
                o = (t(n + r) - t(n - r)) / (2 * r);
            if (!Number.isFinite(o) || 0 === o) return null;
            if (n -= e / o, !Number.isFinite(n)) return null
        }
        const r = t(n);
        return null != r && Math.abs(r) < 1e-10 ? n : null
    }

    function me(t) {
        const e = -1e6;
        let n = e,
            r = t(e);
        for (let o = 1; o <= 4e4; o++) {
            const s = e + 2e6 * o / 4e4,
                i = t(s);
            if (Number.isFinite(i)) {
                if (Math.abs(i) < 1e-12) return s;
                if (Number.isFinite(r) && r * i < 0) {
                    let e = n,
                        o = s,
                        u = r,
                        l = i;
                    for (let n = 0; n < 120; n++) {
                        const n = (e + o) / 2,
                            r = t(n);
                        if (!Number.isFinite(r)) break;
                        if (Math.abs(r) < 1e-12) return n;
                        u * r < 0 ? (o = n, l = r) : (e = n, u = r)
                    }
                    return (e + o) / 2
                }
                n = s, r = i
            } else n = s, r = i
        }
        return null
    }

    function ge(t) {
        if (!Number.isFinite(t)) return t;
        if (Math.abs(t) < 1e-6) return 0;
        const e = Math.round(t);
        return Math.abs(t - e) < 1e-6 ? e : t
    }

    function be(t, e, n) {
        return Xt(t.map(t => "?" === t.t ? Object.prototype.hasOwnProperty.call(e, "?") ? {
            t: "num",
            v: e["?"]
        } : t : "id" === t.t && Object.prototype.hasOwnProperty.call(e, t.v) ? {
            t: "num",
            v: e[t.v]
        } : t), n)
    }

    function Ne(t, e, n, r) {
        const o = {};
        for (let t = 0; t < e.length; t++) o[e[t]] = n[t];
        const s = [];
        for (const e of t) try {
            const t = be(e.left, o, r),
                n = be(e.right, o, r);
            if (!Number.isFinite(t) || !Number.isFinite(n)) return null;
            s.push(t - n)
        } catch (t) {
            return null
        }
        return s
    }

    function ye(t, e) {
        const n = e.length,
            r = t.map((t, n) => t.slice().concat(e[n]));
        for (let t = 0; t < n; t++) {
            let e = -1;
            for (let o = t; o < n; o++)
                if (Math.abs(r[o][t]) > 1e-12) {
                    e = o;
                    break
                } if (e < 0) return null;
            const o = r[t];
            r[t] = r[e], r[e] = o;
            const s = r[t][t];
            for (let e = t; e <= n; e++) r[t][e] /= s;
            for (let e = 0; e < n; e++) {
                if (e === t) continue;
                const o = r[e][t];
                if (0 !== o)
                    for (let s = t; s <= n; s++) r[e][s] -= o * r[t][s]
            }
        }
        return r.map(t => t[n])
    }

    function de(t, e, n, r) {
        let o = r.slice();
        const s = e.length,
            i = 1e-6;
        for (let r = 0; r < 300; r++) {
            const r = Ne(t, e, o, n);
            if (null == r) return null;
            let u = Math.sqrt(r.reduce((t, e) => t + e * e, 0));
            if (u < 1e-13) return o;
            const l = [];
            for (let u = 0; u < r.length; u++) {
                const r = [];
                for (let l = 0; l < s; l++) {
                    const s = o.slice();
                    s[l] += i;
                    const c = o.slice();
                    c[l] -= i;
                    const a = Ne(t, e, s, n),
                        f = Ne(t, e, c, n);
                    if (null == a || null == f) return null;
                    r.push((a[u] - f[u]) / (2 * i))
                }
                l.push(r)
            }
            const c = ye(l, r.map(t => -t));
            if (null == c) return null;
            let a = 1,
                f = 0,
                h = o.map((t, e) => t + a * c[e]),
                p = Ne(t, e, h, n);
            for (; null != p && Math.sqrt(p.reduce((t, e) => t + e * e, 0)) > u && f < 25;) a *= .5, h = o.map((t, e) => t + a * c[e]), p = Ne(t, e, h, n), f++;
            if (null == p || !h.every(Number.isFinite)) return null;
            o = h
        }
        const u = Ne(t, e, o, n);
        return null != u && Math.sqrt(u.reduce((t, e) => t + e * e, 0)) < 1e-10 ? o : null
    }

    function Me(t, e, n) {
        const r = function(t) {
                const e = [-10, -1, -.5, .5, 1, 10];
                if (t <= 3) {
                    const n = [],
                        r = o => {
                            if (o.length !== t)
                                for (const t of e) r(o.concat(t));
                            else n.push(o.slice())
                        };
                    return r([]), n
                }
                const n = [];
                for (let r = 0; r < 200; r++) {
                    const r = [];
                    for (let n = 0; n < t; n++) r.push(e[Math.floor(Math.random() * e.length)]);
                    n.push(r)
                }
                return n
            }(e.length),
            o = [];
        for (const s of r) {
            const r = de(t, e, n, s);
            if (null == r) continue;
            const i = Ne(t, e, r, n);
            null == i || Math.sqrt(i.reduce((t, e) => t + e * e, 0)) >= 1e-6 || (o.some(t => t.every((t, e) => Math.abs(t - r[e]) < 1e-6)) || o.push(r))
        }
        return 0 === o.length ? null : o.map((t, n) => function(t, e, n) {
            return t.map((t, r) => t + (n || "") + "=" + Gt(e[r])).join(",")
        }(e, t.map(ge), o.length > 1 ? g(n + 1) : ""))
    }

    function xe(t) {
        return t.some(t => "id" === t.t && ("sin" === t.v || "cos" === t.v || "tan" === t.v))
    }

    function ve(t, e, n, r) {
        const o = o => {
                try {
                    const s = he(t, o, n, r),
                        i = he(e, o, n, r);
                    return Number.isFinite(s) && Number.isFinite(i) ? s - i : NaN
                } catch (t) {
                    return NaN
                }
            },
            s = [],
            i = [-1e4, -100, -10, -1, -.5, -.1, .1, .5, 1, 10, 100, 1e4];
        for (const t of i) {
            const e = pe(o, t);
            null != e && s.push(e)
        }
        const u = me(o);
        null != u && s.push(u);
        const l = s.filter(t => Number.isFinite(t) && Math.abs(o(t)) < 1e-6);
        if (0 === l.length) return [];
        const c = [];
        for (const t of l) c.some(e => Math.abs(e - t) < 1e-6) || c.push(t);
        return c.sort((t, e) => t - e), c
    }

    function Ee(t) {
        return String(Gt(ge(t)))
    }

    function ke(t, e, n, o, s) {
        if (t === -1 / 0 && e === 1 / 0) return s + r;
        if (t === -1 / 0) return s + " " + (o ? "≤" : "<") + " " + Ee(e);
        if (e === 1 / 0) return s + " " + (n ? "≥" : ">") + " " + Ee(t);
        const i = n ? "≤" : "<",
            u = o ? "≤" : "<";
        return Ee(t) + " " + i + " " + s + " " + u + " " + Ee(e)
    }

    function Se(t, e) {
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
                return !1
        }
    }

    function we(t, e, r) {
        for (const e of t)
            if (xe(e.left) || xe(e.right)) return null;
        const o = t.map(t => n => {
                try {
                    const o = he(t.left, n, e, r),
                        s = he(t.right, n, e, r);
                    return Number.isNaN(o) || Number.isNaN(s) ? NaN : o - s
                } catch (t) {
                    return NaN
                }
            }),
            s = e => {
                for (let n = 0; n < t.length; n++)
                    if (!Se(t[n].op, o[n](e))) return !1;
                return !0
            };
        let i = [];
        for (const n of t) i = i.concat(ve(n.left, n.right, e, r));
        (function(t) {
            for (const e of t)
                for (const t of e.left.concat(e.right)) {
                    if ("id" === t.t && ("sqrt" === t.v || "abs" === t.v || "tan" === t.v)) return !0;
                    if ("/" === t.t) return !0
                }
            return !1
        })(t) && (i = i.concat(function(t) {
            const e = [];
            for (let t = -500; t <= 500; t++) e.push(20 * t);
            for (let t = -500; t <= 500; t++) e.push(.02 * t);
            e.sort((t, e) => t - e);
            const n = (e, n) => t[e](n),
                r = t => Number.isNaN(t),
                o = e => {
                    for (let o = 0; o < t.length; o++)
                        if (r(n(o, e))) return !1;
                    return !0
                },
                s = [],
                i = t => {
                    s.some(e => Math.abs(e - t) < 1e-6) || s.push(t)
                };
            for (let t = 0; t < e.length - 1; t++) {
                const n = e[t],
                    r = e[t + 1];
                if (r - n <= 0) continue;
                const s = o(n);
                if (s === o(r)) continue;
                let u = n,
                    l = r;
                for (let t = 0; t < 80; t++) {
                    const t = (u + l) / 2;
                    if (o(t) === s ? u = t : l = t, l - u < 1e-12) break
                }
                i((u + l) / 2)
            }
            for (let o = 0; o < t.length; o++)
                for (let t = 0; t < e.length - 1; t++) {
                    const s = e[t],
                        u = e[t + 1];
                    if (u - s <= 0) continue;
                    const l = n(o, s),
                        c = n(o, u);
                    if (r(l) || r(c)) continue;
                    if (!Number.isFinite(l) || !Number.isFinite(c)) continue;
                    if (!(l < 0 && c > 0 || l > 0 && c < 0)) continue;
                    let a = s,
                        f = u;
                    const h = l < 0;
                    for (let t = 0; t < 80; t++) {
                        const t = (a + f) / 2,
                            e = n(o, t);
                        if (!r(e) && Number.isFinite(e)) {
                            if (e < 0 === h ? a = t : f = t, f - a < 1e-12) break
                        } else f = t
                    }
                    i((a + f) / 2)
                }
            return s
        }(o))), i.sort((t, e) => t - e);
        const u = [];
        for (const t of i) {
            const e = ge(t);
            u.some(t => Math.abs(t - e) < 1e-6) || u.push(e)
        }
        i = u;
        const l = [-1 / 0].concat(i).concat([1 / 0]),
            c = i.length + 1,
            a = [];
        for (let t = 0; t < c; t++) {
            const e = l[t],
                n = l[t + 1];
            let r;
            r = e === -1 / 0 && n === 1 / 0 ? 0 : e === -1 / 0 ? n - 1 : n === 1 / 0 ? e + 1 : (e + n) / 2, a.push(s(r))
        }
        const f = new Array(l.length).fill(!1);
        for (let t = 1; t <= i.length; t++) f[t] = s(i[t - 1]);
        const h = [];
        let p = 0;
        for (; p < c;) {
            if (!a[p]) {
                p++;
                continue
            }
            let t = p;
            for (; t + 1 < c && a[t + 1] && f[t + 1];) t++;
            const e = l[p],
                n = l[t + 1],
                r = p > 0 && f[p],
                o = t + 1 <= i.length && f[t + 1];
            h.push({
                a: e,
                b: n,
                aIncl: r,
                bIncl: o
            }), p = t + 1
        }
        const m = [];
        for (let t = 1; t <= i.length; t++) !f[t] || a[t - 1] || a[t] || m.push(i[t - 1]);
        const g = [];
        for (const t of h) g.push({
            pos: t.a,
            str: ke(t.a, t.b, t.aIncl, t.bIncl, r)
        });
        for (const t of m) g.push({
            pos: t,
            str: r + " = " + Ee(t)
        });
        return g.sort((t, e) => t.pos < e.pos ? -1 : t.pos > e.pos ? 1 : 0), 0 === g.length ? n : g.map(t => t.str).join(" ∨ ")
    }

    function Oe(t, e) {
        return {
            terms: oe(t.terms.map(t => ({
                c: t.c * e,
                v: t.v
            })))
        }
    }

    function Ae(t, e) {
        const n = function(t, e) {
            let n = 0;
            for (const r of t.terms) {
                let t = r.c;
                for (const n in r.v) {
                    const o = e[n];
                    if (!Number.isFinite(o)) return NaN;
                    t *= Math.pow(o, r.v[n])
                }
                n += t
            }
            return n
        }(t.p, e);
        if (!Number.isFinite(n)) return NaN;
        if ("poly" === t.k) return n;
        if (n < 0) return NaN;
        const r = Math.sqrt(n);
        return "sqrt" === t.k ? r : -r
    }

    function Te(t) {
        return "poly" === t.k ? t.p : null
    }

    function Re(t, e) {
        const n = [],
            r = [],
            o = [];
        for (const s of t.terms) {
            const t = s.v[e] || 0,
                i = {};
            for (const t in s.v) t !== e && (i[t] = s.v[t]);
            const u = {
                c: s.c,
                v: i
            };
            if (0 === t) n.push(u);
            else if (1 === t) r.push(u);
            else {
                if (2 !== t) return null;
                o.push(u)
            }
        }
        const s = {
            terms: oe(n)
        };
        if (o.length) {
            if (r.length) return null;
            const t = {
                terms: oe(o)
            };
            if (!Jt(t)) return null;
            const e = te(t);
            return e > 0 ? {
                deg: 2,
                a: e,
                C: s
            } : null
        }
        if (r.length) {
            const t = {
                terms: oe(r)
            };
            if (!Jt(t)) return null;
            const e = te(t);
            return 0 === e ? {
                deg: 0,
                a: 0,
                C: s
            } : {
                deg: 1,
                a: e,
                C: s
            }
        }
        return {
            deg: 0,
            a: 0,
            C: s
        }
    }

    function qe(t, e) {
        const n = [],
            r = [];
        for (const o of t) {
            const t = Re(o.P, e);
            if (!t || 0 === t.deg) {
                if (t) continue;
                return null
            }
            const s = o.strict;
            if (1 === t.deg) {
                const e = {
                    k: "poly",
                    p: Oe(t.C, -1 / t.a),
                    strict: s
                };
                t.a > 0 ? r.push(e) : n.push(e)
            } else {
                const e = Oe(t.C, -1 / t.a);
                r.push({
                    k: "sqrt",
                    p: e,
                    strict: s
                }), n.push({
                    k: "negsqrt",
                    p: e,
                    strict: s
                })
            }
        }
        return {
            lo: n,
            hi: r
        }
    }

    function Fe(t, e) {
        const n = [],
            r = [],
            o = [],
            s = [];
        for (const i of t) {
            const t = Re(i.P, e);
            if (!t) return null;
            if (0 !== t.deg)
                if (1 === t.deg) {
                    const e = {
                        k: "poly",
                        p: Oe(t.C, -1 / t.a),
                        strict: i.strict
                    };
                    t.a > 0 ? o.push(e) : r.push(e)
                } else s.push({
                    p: Oe(t.C, -1 / t.a),
                    strict: i.strict
                });
            else n.push(i)
        }
        const i = [],
            u = (t, e) => i.push({
                P: t,
                strict: !!e
            });
        for (const t of s) u(ie(t.p), t.strict);
        for (const t of r)
            for (const e of o) {
                const n = Te(t),
                    r = Te(e);
                n && r && u(ue(n, r), t.strict || e.strict)
            }
        for (const t of r) {
            const e = Te(t);
            if (!e || !Jt(e)) continue;
            const n = te(e);
            if (!(n < 0))
                for (const e of s) u(ue(Kt(n * n), e.p), t.strict || e.strict)
        }
        return n.concat(i)
    }

    function je(t, e) {
        let n = t;
        for (const t of e) {
            const e = Fe(n, t);
            if (!e) return null;
            n = e
        }
        return n
    }

    function Pe(t, e) {
        for (const n of t)
            for (const t of n.p.terms)
                for (const n in t.v)
                    if (!e.has(n)) return !1;
        return !0
    }

    function Be(t, e) {
        let n = -1 / 0,
            r = 1 / 0,
            o = !1,
            s = !1;
        for (const r of t.allLo) {
            const t = Ae(r, e);
            if (!Number.isFinite(t)) return null;
            t > n && (n = t, o = !!r.strict)
        }
        for (const n of t.allHi) {
            const t = Ae(n, e);
            if (!Number.isFinite(t)) return null;
            t < r && (r = t, s = !!n.strict)
        }
        return {
            lo: n,
            hi: r,
            loS: o,
            hiS: s
        }
    }

    function Ue(t, e, n) {
        const r = new Set,
            o = [];
        for (const e of t) {
            const t = Ce(e) + "|" + !!e.strict;
            r.has(t) || (r.add(t), o.push(e))
        }
        if (0 === (t = o).length) return {
            ok: !0,
            expr: null
        };
        if (1 === t.length) return {
            ok: !0,
            expr: t[0]
        };
        const s = [0, .25, .5, .75, 1];
        let i = [{}];
        for (const t of n) {
            const e = [];
            for (const n of i) {
                const r = Be(t, n);
                if (!r) continue;
                let o = Number.isFinite(r.lo) ? Math.max(r.lo, -6) : -6,
                    i = Number.isFinite(r.hi) ? Math.min(r.hi, 6) : 6;
                if (!(o > i))
                    for (const r of s) {
                        const s = Object.assign({}, n);
                        s[t.name] = o + (i - o) * r, e.push(s)
                    }
            }
            if (i = e, i.length > 2e3) break
        }
        0 === i.length && (i = [{}]);
        let u = null,
            l = 0;
        for (const n of t) {
            let r = !0,
                o = 0;
            for (const s of i) {
                const i = Ae(n, s);
                if (Number.isFinite(i)) {
                    o++;
                    for (const o of t) {
                        if (o === n) continue;
                        const t = Ae(o, s);
                        if (Number.isFinite(t) && (e ? i < t - 1e-9 : i > t + 1e-9)) {
                            r = !1;
                            break
                        }
                    }
                    if (!r) break
                }
            }
            r && o > 0 && (u = n, l++)
        }
        return 1 === l && u ? {
            ok: !0,
            expr: u
        } : {
            ok: !1
        }
    }

    function Ie(t) {
        const e = oe(t.terms),
            n = {
                terms: e.filter(t => Object.keys(t.v).length > 0)
            },
            r = e.filter(t => 0 === Object.keys(t.v).length).reduce((t, e) => t + e.c, 0),
            o = ae(n);
        return "0" === o ? fe(r) : 0 === r ? o : "-" === o.charAt(0) ? fe(r) + " - " + o.slice(1).trim() : fe(r) + " + " + o
    }

    function Ce(t) {
        if ("poly" === t.k) return Ie(t.p);
        if (Jt(t.p)) {
            const e = te(t.p);
            if (e >= 0) {
                const n = Math.sqrt(e),
                    r = Number.isInteger(n) ? String(n) : String(Gt(n));
                return ("negsqrt" === t.k && 0 !== n ? "-" : "") + r
            }
        }
        return ("negsqrt" === t.k ? "-" : "") + "sqrt(" + Ie(t.p) + ")"
    }

    function Ve(t) {
        if (!Jt(t.p)) return null;
        const e = te(t.p);
        if ("poly" === t.k) return e;
        if (e < 0) return null;
        const n = Math.sqrt(e);
        return "sqrt" === t.k ? n : -n
    }

    function ze(t, e, n) {
        const r = [];
        for (const o of t.terms) {
            let t = o.c;
            const s = {};
            for (const r in o.v) r === e ? t *= Math.pow(n, o.v[r]) : s[r] = o.v[r];
            r.push({
                c: t,
                v: s
            })
        }
        return {
            terms: oe(r)
        }
    }

    function Le(t, e) {
        let n = t.p;
        for (const t in e) n = ze(n, t, e[t]);
        return {
            k: t.k,
            p: n,
            strict: t.strict
        }
    }

    function $e(t, e, n) {
        const r = e.length;
        if (r < 2 || r > 4) return null;
        const s = [];
        for (let e = 0; e < t.length; e++) "!=" === t[e].op && s.push(e);
        return s.length ? function(t, e, n, r) {
            if (r.length > 2) return null;
            const s = [];
            for (let o = 0; o < 1 << r.length; o++) {
                const i = Ze(t.map(function(t, e) {
                    const n = r.indexOf(e);
                    return n < 0 ? t : {
                        left: t.left,
                        right: t.right,
                        op: o >> n & 1 ? ">" : "<"
                    }
                }), e, n);
                if (null == i) return null;
                s.push(i)
            }
            return function(t, e) {
                const n = e.map(function() {
                    return []
                });
                for (const r of t) {
                    const t = r.split(o);
                    if (t.length !== e.length) return null;
                    for (let r = 0; r < e.length; r++) {
                        const e = t[r].trim();
                        n[r].indexOf(e) < 0 && n[r].push(e)
                    }
                }
                const r = [];
                for (let t = 0; t < e.length; t++) {
                    const e = n[t];
                    1 === e.length ? r.push(e[0]) : r.push("(" + e.slice().sort().join(" ∨ ") + ")")
                }
                return r.join(o)
            }(s, e)
        }(t, e, n, s) : Ze(t, e, n)
    }

    function Ze(t, e, n) {
        const s = e.length,
            i = function(t, e) {
                const n = {},
                    r = t => {
                        if (!t || 1 !== t.length) return null;
                        const n = t[0];
                        return "id" === n.t && e.indexOf(n.v) >= 0 ? {
                            type: "var",
                            name: n.v
                        } : "num" === n.t && 0 === n.v ? {
                            type: "zero"
                        } : null
                    };
                for (const e of t) {
                    const t = r(e.left),
                        o = r(e.right);
                    if (!t || !o) continue;
                    let s = 0;
                    if ("var" === t.type && "zero" === o.type ? ">=" === e.op || ">" === e.op ? s = 1 : "<=" !== e.op && "<" !== e.op || (s = -1) : "zero" === t.type && "var" === o.type && ("<=" === e.op || "<" === e.op ? s = 1 : ">=" !== e.op && ">" !== e.op || (s = -1)), 0 !== s) {
                        const e = "var" === t.type ? t.name : o.name;
                        Object.prototype.hasOwnProperty.call(n, e) ? n[e] !== s && (n[e] = 0) : n[e] = s
                    }
                }
                const o = t => {
                    const e = [];
                    for (let r = 0; r < t.length; r++) {
                        if ("id" === t[r].t && "abs" === t[r].v && t[r + 1] && "(" === t[r + 1].t && t[r + 2] && "id" === t[r + 2].t && n[t[r + 2].v] && t[r + 3] && ")" === t[r + 3].t) {
                            const o = t[r + 2].v;
                            1 === n[o] ? e.push({
                                t: "id",
                                v: o
                            }) : e.push({
                                t: "u-"
                            }, {
                                t: "id",
                                v: o
                            }), r += 3;
                            continue
                        }
                        e.push(t[r])
                    }
                    return e
                };
                return t.map(t => ({
                    left: o(t.left),
                    right: o(t.right),
                    op: t.op
                }))
            }(t, e),
            u = function(t, e) {
                const n = [];
                for (const r of t) {
                    let t, o;
                    try {
                        t = ce(r.left, e), o = ce(r.right, e)
                    } catch (t) {
                        return null
                    }
                    const s = ue(t, o);
                    switch (r.op) {
                        case "<=":
                            n.push({
                                P: s,
                                strict: !1
                            });
                            break;
                        case ">=":
                            n.push({
                                P: ie(s),
                                strict: !1
                            });
                            break;
                        case "<":
                            n.push({
                                P: s,
                                strict: !0
                            });
                            break;
                        case ">":
                            n.push({
                                P: ie(s),
                                strict: !0
                            });
                            break;
                        case "=":
                            n.push({
                                P: s,
                                strict: !1
                            }, {
                                P: ie(s),
                                strict: !1
                            });
                            break;
                        default:
                            return null
                    }
                }
                return n
            }(i, n);
        if (!u) return null;
        const l = [];
        for (let t = 0; t < s; t++) {
            const n = je(u, e.slice(t + 1));
            if (!n) return null;
            const r = qe(n, e[t]);
            if (!r) return null;
            const o = new Set(e.slice(0, t));
            if (!Pe(r.lo.concat(r.hi), o)) return null;
            const s = Ue(r.lo, !0, l),
                i = Ue(r.hi, !1, l);
            if (!s.ok || !i.ok) return null;
            l.push({
                name: e[t],
                lo: s.expr,
                hi: i.expr,
                allLo: r.lo,
                allHi: r.hi
            })
        }
        return function(t, e, n, r) {
            let o = 20240607;
            const s = () => (o = 1103515245 * o + 12345 & 2147483647, o / 2147483647),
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
                            return !1
                    }
                },
                l = e => {
                    for (const n of t) {
                        let t, o;
                        try {
                            t = be(n.left, e, r), o = be(n.right, e, r)
                        } catch (t) {
                            return !1
                        }
                        if (!u(n.op, t - o)) return !1
                    }
                    return !0
                },
                c = t => {
                    for (const e of n) {
                        const n = Be(e, t);
                        if (!n) return !1;
                        const r = t[e.name];
                        if (n.loS ? !(r > n.lo + i) : !(r >= n.lo - i)) return !1;
                        if (n.hiS ? !(r < n.hi - i) : !(r <= n.hi + i)) return !1
                    }
                    return !0
                };
            for (let t = 0; t < 4e3; t++) {
                const t = {};
                for (const n of e) t[n] = 12 * s() - 6;
                if (l(t) !== c(t)) return !1
            }
            for (let t = 0; t < 1200; t++) {
                const t = {};
                for (const e of n) {
                    const n = Be(e, t);
                    if (!n) return !1;
                    const r = Math.max(n.lo, -6),
                        o = Math.min(n.hi, 6);
                    if (r > o) return !1;
                    t[e.name] = r + (o - r) * s()
                }
                if (!l(t)) return !1
            }
            return !0
        }(t, e, l, n) ? function(t) {
            const e = [],
                n = {};
            for (const o of t) {
                const t = o.lo ? Le(o.lo, n) : null,
                    s = o.hi ? Le(o.hi, n) : null;
                if (!t && !s) {
                    e.push(o.name + r);
                    continue
                }
                const i = t ? Ce(t) : null,
                    u = s ? Ce(s) : null;
                if (t && s && i === u && !t.strict && !s.strict) {
                    e.push(o.name + " = " + i);
                    const r = Ve(t);
                    null !== r && (n[o.name] = r);
                    continue
                }
                t && s ? e.push(i + (t.strict ? " < " : " ≤ ") + o.name + (s.strict ? " < " : " ≤ ") + u) : t ? e.push(o.name + (t.strict ? " > " : " ≥ ") + i) : e.push(o.name + (s.strict ? " < " : " ≤ ") + u);
                const l = t ? Ve(t) : null,
                    c = s ? Ve(s) : null;
                null !== l && null !== c && Math.abs(l - c) < 1e-12 && (n[o.name] = (l + c) / 2)
            }
            return e.join(o)
        }(l) : null
    }

    function De(t) {
        if (!t || t.length < 3) return null;
        if ("id" !== t[0].t) return null;
        const e = t[0].v;
        if ("sin" !== e && "cos" !== e && "tan" !== e) return null;
        if ("(" !== t[1].t) return null;
        if (")" !== t[t.length - 1].t) return null;
        let n = 0,
            r = -1;
        for (let e = 1; e < t.length; e++)
            if ("(" === t[e].t) n++;
            else if (")" === t[e].t && (n--, 0 === n)) {
            r = e;
            break
        }
        return r !== t.length - 1 ? null : {
            fn: e,
            inner: t.slice(2, r)
        }
    }

    function Xe(t, e) {
        for (const n of t) {
            if ("?" === n.t) return !1;
            if ("id" === n.t && _t(n.v, e)) return !1
        }
        return !0
    }

    function Ge(t, e) {
        for (let n = 1; n <= 16; n++) {
            const r = Math.round(t * n);
            if (0 !== r) {
                if (Math.abs(r / n - t) < e) return {
                    p: r,
                    q: n
                }
            } else if (Math.abs(t) < e) return {
                p: 0,
                q: 1
            }
        }
        return null
    }

    function He(t) {
        if (!Number.isFinite(t)) return String(t);
        if (Math.abs(t) < 1e-12) return "0";
        const e = t / Math.PI,
            n = Math.round(e);
        if (Math.abs(e - n) < 1e-9) return 0 === n ? "0" : 1 === n ? "π" : -1 === n ? "-π" : n + "π";
        const r = Ge(e, 1e-9);
        if (r) {
            const {
                p: t,
                q: e
            } = r;
            return 1 === e ? 1 === t ? "π" : -1 === t ? "-π" : t + "π" : 1 === t ? "π/" + e : -1 === t ? "-π/" + e : t + "π/" + e
        }
        return String(Gt(t))
    }

    function _e(t, e, n, r) {
        let o = null,
            s = null,
            i = null;
        const u = De(t),
            l = Xe(e, n);
        if (u && l) o = u.fn, s = u.inner, i = e;
        else {
            const r = De(e),
                u = Xe(t, n);
            r && u && (o = r.fn, s = r.inner, i = t)
        }
        if (!o) return null;
        let c;
        try {
            c = Xt(i, n)
        } catch (t) {
            return null
        }
        if (!Number.isFinite(c)) return null;
        const a = function(t, e, n) {
            const r = r => {
                    try {
                        const o = he(t, r, n, e);
                        return Number.isFinite(o) ? o : null
                    } catch (t) {
                        return null
                    }
                },
                o = r(0),
                s = r(1),
                i = r(2);
            if (null == o || null == s || null == i) return null;
            const u = s - o;
            return Math.abs(2 * u + o - i) > 1e-6 ? null : {
                a: u,
                b: o
            }
        }(s, r, n);
        if (!a || Math.abs(a.a) < 1e-12) return null;
        const f = a.a,
            h = a.b;
        let p = [];
        if ("sin" === o) {
            if (c < -1 || c > 1) return null;
            const t = Math.asin(c);
            p.push(t, Math.PI - t)
        } else if ("cos" === o) {
            if (c < -1 || c > 1) return null;
            const t = Math.acos(c);
            p.push(t, -t)
        } else p.push(Math.atan(c));
        const m = p.map(t => (t - h) / f),
            g = "tan" === o ? Math.abs(Math.PI / f) : Math.abs(2 * Math.PI / f),
            b = "tan" === o ? Math.PI : 2 * Math.PI,
            N = [];
        for (let t of m) {
            const e = t - Math.floor(t / g) * g;
            N.some(t => Math.abs(t - e) < 1e-9) || N.push(e)
        }
        if (0 === N.length) return null;
        const y = function(t) {
                const e = t / Math.PI,
                    n = Math.round(e);
                if (Math.abs(e - n) < 1e-9) return 0 === n ? "k" : 1 === n ? "kπ" : n + "kπ";
                const r = Ge(e, 1e-9);
                if (r) {
                    const {
                        p: t,
                        q: e
                    } = r;
                    return 1 === e ? 1 === t ? "kπ" : t + "kπ" : 1 === t ? "(1/" + e + ")kπ" : "(" + t + "/" + e + ")kπ"
                }
                return Gt(e) + "kπ"
            }(g),
            d = N.map(t => {
                let e = f * t + h,
                    n = 0;
                for (;
                    (e > b / 2 || e <= -b / 2) && n++ < 100;) e > b / 2 ? e -= b : e += b;
                const o = function(t, e, n) {
                    const r = He(t / e),
                        o = n / e;
                    if (r.indexOf("π") >= 0 && Math.abs(o) > 1e-12 && He(o).indexOf("π") < 0) return o > 0 ? r + " - " + Gt(o) : r + " + " + Gt(-o);
                    return He(t / e - o)
                }(e, f, h);
                return r + " = " + ("0" === o ? y : o + " + " + y)
            });
        return d.join(" ; ")
    }

    function We(t, e) {
        const r = dt(String(t).trim().replace(/[；;]/g, ";").replace(/[，,]/g, ",").replace(/[（]/g, "(").replace(/[）]/g, ")")),
            o = !!(e && e.unknowns && Object.prototype.hasOwnProperty.call(e.unknowns, "k")),
            u = r === n || "{}" === r || -1 !== r.indexOf("∅") || -1 !== r.indexOf("∈") || -1 !== r.indexOf("kπ") && !o || (l = r, m.test(String(l))) || s.some(t => -1 !== r.indexOf(t)) || i.some(t => -1 !== r.indexOf(t));
        var l;
        const c = /[∨∪;∧∩]/;
        if (u && o && c.test(r)) {
            const t = r.split(/([∨∪;∧∩])/),
                n = [];
            let o = !0;
            for (const r of t) {
                const t = r.trim();
                if ("" === t || c.test(t)) {
                    n.push(r);
                    continue
                }
                const s = We(t, e);
                let i;
                if ("string" == typeof s) i = s;
                else {
                    if ("number" != typeof s || Number.isNaN(s)) {
                        o = !1;
                        break
                    }
                    i = String(s)
                }
                if (-1 !== i.indexOf("k")) {
                    o = !1;
                    break
                }
                n.push(r.replace(t, i))
            }
            if (o) {
                const t = n.join("");
                if (t !== r) return t
            }
        }
        if (u) return r;
        const a = xt(t);
        let f;
        try {
            f = kt(Et(a))
        } catch (t) {
            return !/[=<>]/.test(a) && NaN
        }
        const h = Wt(f);
        if (null !== h) {
            const t = Yt(h, e);
            if (0 === t.length) {
                for (const t of h) {
                    let n, r, o;
                    try {
                        n = Xt(t.left, e)
                    } catch (t) {
                        return !1
                    }
                    try {
                        r = Xt(t.right, e)
                    } catch (t) {
                        return !1
                    }
                    if (Number.isNaN(n) || Number.isNaN(r)) return !1;
                    if (o = "=" === t.op ? Ht(n, r) : "!=" === t.op ? !Ht(n, r) : Se(t.op, n - r), !o) return !1
                }
                return !0
            }
            if (h.some(t => "=" !== t.op)) {
                if (1 === t.length) {
                    const n = we(h, e, t[0]);
                    return null == n ? NaN : n
                }
                const n = $e(h, t, e);
                return null == n ? NaN : n
            }
            const n = h.length,
                r = t.length;
            if (1 === n && 1 === r) {
                const n = _e(h[0].left, h[0].right, e, t[0]);
                if (null != n) return n;
                const r = function(t, e, n, r) {
                    const o = o => {
                            try {
                                const s = he(t, o, n, r),
                                    i = he(e, o, n, r);
                                return Number.isFinite(s) && Number.isFinite(i) ? s - i : NaN
                            } catch (t) {
                                return NaN
                            }
                        },
                        s = [],
                        i = [-1e4, -100, -10, -1, -.5, -.1, .1, .5, 1, 10, 100, 1e4];
                    for (const t of i) {
                        const e = pe(o, t);
                        null != e && s.push(e)
                    }
                    const u = me(o);
                    null != u && s.push(u);
                    const l = s.filter(t => Number.isFinite(t) && Math.abs(o(t)) < 1e-6);
                    if (0 === l.length) return null;
                    const c = [];
                    for (const t of l) c.some(e => Math.abs(e - t) < 1e-6) || c.push(t);
                    return c.sort((t, e) => t - e), c.map((t, e) => (c.length > 1 ? r + g(e + 1) : r) + "=" + Gt(ge(t)))
                }(h[0].left, h[0].right, e, t[0]);
                return null == r ? NaN : r.join(",")
            }
            if (1 === n && 2 === r) {
                const t = function(t, e) {
                    if (!t || "=" !== t.op) return null;
                    const n = t.left,
                        r = t.right,
                        o = t => {
                            if (!t || 4 !== t.length) return null;
                            const n = t[0],
                                r = t[1],
                                o = t[2],
                                s = t[3];
                            return "id" !== n.t || "abs" !== n.v || "(" !== r.t || ")" !== s.t ? null : "?" === o.t ? "?" : "id" === o.t && _t(o.v, e) ? o.v : null
                        },
                        s = t => {
                            if (!t || 1 !== t.length) return null;
                            const n = t[0];
                            return "?" === n.t ? "?" : "id" === n.t && _t(n.v, e) ? n.v : null
                        };
                    let i = null,
                        u = null;
                    const l = o(n),
                        c = o(r),
                        a = s(n),
                        f = s(r);
                    if (null !== l && null !== f) i = l, u = f;
                    else {
                        if (null === c || null === a) return null;
                        i = c, u = a
                    }
                    return i === u ? null : u + "<0→∅; " + u + "=0→" + i + "=0; " + u + ">0→" + i + "=" + u + "∨" + i + "=-" + u
                }(h[0], e);
                if (null != t) return t
            }
            if (n === r && r >= 2) {
                const n = Me(h, t, e);
                return null == n ? NaN : n.join(";")
            }
            return NaN
        }
        const p = function(t) {
            let e = 0;
            for (const n of t) "id" !== n.t || "π" !== n.v && "pi" !== n.v || e++;
            return e
        }(f) >= 2;
        if (function(t, e) {
                return t.some(t => "id" === t.t && _t(t.v, e))
            }(f, e)) try {
            const t = ce(f, e, p);
            return Jt(t) ? Gt(te(t)) : ae(t, p)
        } catch (t) {
            if (t && "not a polynomial: function of variable" === t.message) try {
                const t = ce(f, e, p, !0);
                return Jt(t) ? Gt(te(t)) : ae(t, p)
            } catch (t) {
                return a
            }
            return NaN
        }
        if (p) try {
            const t = ce(f, e, !0);
            return Jt(t) ? Gt(te(t)) : ae(t, !0)
        } catch (t) {}
        return Gt(Xt(f, e))
    }
    t.extensions.register(new class {
        constructor() {
            this.unknowns = {}, this.funcs = Lt, this.resultReady = !1, this.lastExpr = "", this.lastRaw = NaN, this.lastText = "", this.lastKind = "error", this.lastProcess = ""
        }
        getInfo() {
            return {
                id: "calculator",
                name: e("计算器", "Calculator", "计算器（Calculator）"),
                color1: "#5C9CF0",
                color2: "#3F7FD6",
                color3: "#2E63AD",
                blocks: [{
                    opcode: "compute",
                    blockType: t.BlockType.REPORTER,
                    text: e("计算 [EXPRESSION]", "calculate [EXPRESSION]", "计算（Calculate） [EXPRESSION]"),
                    arguments: {
                        EXPRESSION: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "1 + 2 ^ 3",
                            acceptReporters: !0
                        }
                    }
                }, {
                    opcode: "setUnknown",
                    blockType: t.BlockType.COMMAND,
                    text: e("设置变量 [NAME] 为 [VALUE]", "set [NAME] to [VALUE]", "设置变量（Set Variable） [NAME] 为 [VALUE]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "x"
                        },
                        VALUE: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "0",
                            acceptReporters: !0
                        }
                    }
                }, {
                    opcode: "getUnknown",
                    blockType: t.BlockType.REPORTER,
                    text: e("查询变量 [NAME]", "value of variable [NAME]", "查询变量（Get Variable） [NAME]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "x"
                        }
                    }
                }, {
                    opcode: "deleteUnknown",
                    blockType: t.BlockType.COMMAND,
                    text: e("删除变量 [NAME]", "delete variable [NAME]", "删除变量（Delete Variable） [NAME]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "x"
                        }
                    }
                }, {
                    opcode: "defineFunc",
                    blockType: t.BlockType.COMMAND,
                    text: e("定义函数 [NAME]（[PARAMS]）为 [BODY]", "define function [NAME]([PARAMS]) as [BODY]", "定义函数（Define Function） [NAME]（[PARAMS]）为 [BODY]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "f"
                        },
                        PARAMS: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "x"
                        },
                        BODY: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "x^2+1",
                            acceptReporters: !0
                        }
                    }
                }, {
                    opcode: "getFunc",
                    blockType: t.BlockType.REPORTER,
                    text: e("查询函数 [NAME]", "function [NAME]", "查询函数（Get Function） [NAME]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "f"
                        }
                    }
                }, {
                    opcode: "deleteFunc",
                    blockType: t.BlockType.COMMAND,
                    text: e("删除函数 [NAME]", "delete function [NAME]", "删除函数（Delete Function） [NAME]"),
                    arguments: {
                        NAME: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "f"
                        }
                    }
                }, {
                    opcode: "toBoolean",
                    blockType: t.BlockType.BOOLEAN,
                    text: e("把 [VALUE] 转成布尔值", "convert [VALUE] to boolean", "把 [VALUE] 转成布尔值（To Boolean）"),
                    arguments: {
                        VALUE: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "1",
                            acceptReporters: !0
                        }
                    }
                }, "---", {
                    opcode: "storeResult",
                    blockType: t.BlockType.COMMAND,
                    text: e("计算 [EXPRESSION] 并等待", "compute [EXPRESSION] and wait", "计算（Compute） [EXPRESSION] 并等待（Wait）"),
                    arguments: {
                        EXPRESSION: {
                            type: t.ArgumentType.STRING,
                            defaultValue: "?^2 > 4",
                            acceptReporters: !0
                        }
                    }
                }, {
                    opcode: "getProcess",
                    blockType: t.BlockType.REPORTER,
                    text: e("过程", "process", "过程（Process）")
                }, {
                    opcode: "getResult",
                    blockType: t.BlockType.REPORTER,
                    text: e("结果", "result", "结果（Result）")
                }, "---", {
                    opcode: "power",
                    blockType: t.BlockType.REPORTER,
                    text: e("幂 [BASE] ^ [EXPONENT]", "[BASE] ^ [EXPONENT]", "幂（Power） [BASE] ^ [EXPONENT]"),
                    arguments: {
                        BASE: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 2
                        },
                        EXPONENT: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 10
                        }
                    }
                }, {
                    opcode: "sqrt",
                    blockType: t.BlockType.REPORTER,
                    text: e("平方根 √ [NUMBER]", "√ [NUMBER]", "平方根（Square Root） √ [NUMBER]"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 9
                        }
                    }
                }, {
                    opcode: "abs",
                    blockType: t.BlockType.REPORTER,
                    text: e("绝对值 | [NUMBER] |", "| [NUMBER] |", "绝对值（Absolute） | [NUMBER] |"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: -5
                        }
                    }
                }, {
                    opcode: "sin",
                    blockType: t.BlockType.REPORTER,
                    text: e("正弦 sin [NUMBER]", "sin [NUMBER]", "正弦（Sine） sin [NUMBER]"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                }, {
                    opcode: "cos",
                    blockType: t.BlockType.REPORTER,
                    text: e("余弦 cos [NUMBER]", "cos [NUMBER]", "余弦（Cosine） cos [NUMBER]"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                }, {
                    opcode: "tan",
                    blockType: t.BlockType.REPORTER,
                    text: e("正切 tan [NUMBER]", "tan [NUMBER]", "正切（Tangent） tan [NUMBER]"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 0
                        }
                    }
                }, {
                    opcode: "log",
                    blockType: t.BlockType.REPORTER,
                    text: e("对数 log [NUMBER] 底 [BASE]", "log [NUMBER] base [BASE]", "对数（Log） log [NUMBER] 底 [BASE]"),
                    arguments: {
                        NUMBER: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 100
                        },
                        BASE: {
                            type: t.ArgumentType.NUMBER,
                            defaultValue: 10
                        }
                    }
                }]
            }
        }
        evaluate(t, e) {
            e && (ct = e.target || null);
            const n = String(null == t ? "" : t);
            if (mt(), at = !1, /SCR\s*\(/i.test(n)) try {
                xt(n)
            } catch (t) {}
            let r;
            try {
                r = We(n, this)
            } catch (t) {
                r = NaN
            }
            return "number" == typeof r && Number.isNaN(r) && -1 !== n.indexOf(",") && /[√|∨∧∪∩∈∅]/.test(n) ? ut(n.trim()) : at && "number" == typeof r && Number.isFinite(r) && function(t) {
                const e = String(t).trim();
                if (!/^E\s*\(/.test(e)) return !1;
                let n = 0;
                for (let t = e.indexOf("("); t < e.length; t++)
                    if ("(" === e[t]) n++;
                    else if (")" === e[t] && (n--, 0 === n)) return t === e.length - 1;
                return !1
            }(n) ? (o = r, Number.isFinite(o) ? String(Gt(100 * o)) + "%" : NaN) : wt(r) ? Vt(r) : "string" == typeof r ? ut(r) : r;
            var o
        }
        compute(t, e) {
            const n = null == t || null == t.EXPRESSION ? "" : t.EXPRESSION;
            return D(bt(this.evaluate(n, e)))
        }
        storeResult(t, e) {
            const n = null == t || null == t.EXPRESSION ? "" : t.EXPRESSION,
                r = String(n);
            ct = e && e.target || null, this.resultReady = !1, this.lastExpr = r, this.lastRaw = NaN, this.lastText = "", this.lastKind = "error", this.lastProcess = "";
            try {
                const t = this.evaluate(r, e);
                this.lastRaw = t;
                const n = "string" == typeof t ? t : u(t);
                this.lastKind = function(t, e) {
                    if ("boolean" == typeof t) return "boolean";
                    if ("number" == typeof t) return Number.isNaN(t) ? "error" : "number";
                    const n = String(e);
                    return "∅" === n || "{}" === n || "Ø" === n || "ø" === n ? "empty" : -1 !== n.indexOf("∈ ℝ") ? "any" : /[<≤>≥∨∪∧∩]/.test(n) ? "interval" : -1 !== n.indexOf("=") ? "solution" : "polynomial"
                }(t, n);
                const o = ot(r, n, this.lastKind, this);
                this.lastText = Z(bt(n)), this.lastProcess = Z(bt(o)), this.resultReady = !0
            } catch (t) {
                this.lastText = "NaN", this.lastProcess = Z(ot(r, "NaN", "error", this))
            }
            return Promise.resolve(this.resultReady)
        }
        getProcess() {
            return this.resultReady && this.lastProcess || ""
        }
        getResult() {
            return this.resultReady && this.lastText || ""
        }
        toBoolean(t) {
            try {
                return function(t) {
                    if ("boolean" == typeof t) return t;
                    if ("number" == typeof t) return !Number.isNaN(t) && 0 !== t;
                    if (null == t) return !1;
                    if ("string" == typeof t) {
                        const e = t.trim();
                        if ("" === e) return !1;
                        const n = e.toLowerCase();
                        if ("false" === n || "nan" === n || "假" === e) return !1;
                        if ("true" === n || "真" === e) return !0;
                        if (lt.has(n) || lt.has(e)) return !1;
                        const r = Number(e);
                        return !!Number.isNaN(r) || 0 !== r
                    }
                    return !0
                }(null == t ? void 0 : t.VALUE)
            } catch (t) {
                return !1
            }
        }
        power(t) {
            try {
                const e = Number(null == t ? null : t.BASE),
                    n = Number(null == t ? null : t.EXPONENT);
                if (!Number.isFinite(e) || !Number.isFinite(n)) return NaN;
                const r = Math.pow(e, n);
                return Number.isFinite(r) ? Gt(r) : NaN
            } catch (t) {
                return NaN
            }
        }
        sqrt(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                if (!Number.isFinite(e)) return NaN;
                const n = Math.sqrt(e);
                return Number.isFinite(n) ? Gt(n) : NaN
            } catch (t) {
                return NaN
            }
        }
        abs(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                return Number.isFinite(e) ? Number.isInteger(e) ? Math.abs(e) : Gt(Math.abs(e)) : NaN
            } catch (t) {
                return NaN
            }
        }
        sin(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                if (!Number.isFinite(e)) return NaN;
                const n = Math.sin(e);
                return Number.isFinite(n) ? Gt(n) : NaN
            } catch (t) {
                return NaN
            }
        }
        cos(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                if (!Number.isFinite(e)) return NaN;
                const n = Math.cos(e);
                return Number.isFinite(n) ? Gt(n) : NaN
            } catch (t) {
                return NaN
            }
        }
        tan(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                if (!Number.isFinite(e)) return NaN;
                if (Math.abs(Math.cos(e)) < 1e-12) return NaN;
                const n = Math.tan(e);
                return Number.isFinite(n) ? Gt(n) : NaN
            } catch (t) {
                return NaN
            }
        }
        log(t) {
            try {
                const e = Number(null == t ? null : t.NUMBER);
                let n = Number(null == t ? null : t.BASE);
                if (Number.isFinite(n) && 0 !== n || (n = 10), !Number.isFinite(e) || e <= 0 || n <= 0 || Math.abs(n - 1) < 1e-12) return NaN;
                const r = Math.log(e) / Math.log(n);
                return Number.isFinite(r) ? Gt(r) : NaN
            } catch (t) {
                return NaN
            }
        }
        setUnknown(t, e) {
            try {
                const n = String((null == t ? "" : t.NAME) || "").trim();
                if (!st(n)) return "badname";
                this.unknowns || (this.unknowns = {});
                const r = String(null == (null == t ? null : t.VALUE) ? "" : t.VALUE).trim();
                if ("" === r) return "badvalue";
                let o;
                try {
                    o = this.evaluate(r, e)
                } catch (t) {
                    return "badvalue"
                }
                return "number" == typeof o && Number.isFinite(o) ? (this.unknowns[n] = o, "ok") : "badvalue"
            } catch (t) {
                return "badvalue"
            }
        }
        getUnknown(t) {
            try {
                const e = null == t ? null : t.NAME,
                    r = String(null == e ? "" : e).trim();
                if (this.unknowns || (this.unknowns = {}), it(r)) {
                    const t = Object.keys(this.unknowns).sort();
                    return t.length ? t.map(t => t + "=" + String(D(this.unknowns[t]))).join(", ") : n
                }
                return st(r) && Object.prototype.hasOwnProperty.call(this.unknowns, r) ? this.unknowns[r] : ""
            } catch (t) {
                return ""
            }
        }
        deleteUnknown(t) {
            try {
                const e = null == t ? null : t.NAME,
                    n = String(null == e ? "" : e).trim();
                if (this.unknowns || (this.unknowns = {}), it(n)) return void(this.unknowns = {});
                if (!st(n)) return;
                delete this.unknowns[n]
            } catch (t) {}
        }
        defineFunc(t) {
            try {
                const e = String((null == t ? "" : t.NAME) || "").trim();
                if (!$t(e)) return "badname";
                const n = String(null == (null == t ? null : t.PARAMS) ? "" : t.PARAMS).trim(),
                    r = "" === n ? [] : n.split(",").map(t => t.trim());
                if (r.length < 1 || r.length > 4) return "badparams";
                const o = Object.create(null);
                for (const t of r) {
                    if (!st(t) || o[t]) return "badparams";
                    o[t] = !0
                }
                const s = String(null == (null == t ? null : t.BODY) ? "" : t.BODY).trim();
                if ("" === s) return "badbody";
                try {
                    kt(Et(xt(s)))
                } catch (t) {
                    return "badbody"
                }
                return this.funcs || (this.funcs = Lt),
                    function(t, e, n) {
                        var r = Object.create(null);

                        function o(e) {
                            for (var s, i = /\b([A-Za-z]{1,16})\s*\(/g; s = i.exec(e);) {
                                var u = s[1];
                                if (u === t) return !0;
                                if (Object.prototype.hasOwnProperty.call(n, u) && !r[u] && (r[u] = !0, o(n[u].body))) return !0
                            }
                            return !1
                        }
                        return o(e)
                    }(e, s, this.funcs) ? "badcycle" : (this.funcs[e] = {
                        params: r.slice(),
                        body: s
                    }, "ok")
            } catch (t) {
                return "badbody"
            }
        }
        getFunc(t) {
            try {
                const e = String(null == (null == t ? null : t.NAME) ? "" : t.NAME).trim(),
                    r = this.funcs || Lt;
                if (it(e)) {
                    const t = Object.keys(r).sort();
                    return t.length ? t.map(t => Dt(t, r[t])).join(", ") : n
                }
                return Object.prototype.hasOwnProperty.call(r, e) ? Dt(e, r[e]) : ""
            } catch (t) {
                return ""
            }
        }
        deleteFunc(t) {
            try {
                const e = String(null == (null == t ? null : t.NAME) ? "" : t.NAME).trim(),
                    n = this.funcs || Lt;
                if (it(e)) return void Object.keys(n).forEach(t => {
                    delete n[t]
                });
                if (!$t(e)) return;
                delete n[e]
            } catch (t) {}
        }
    })
}(Scratch);