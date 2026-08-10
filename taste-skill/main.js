/*
	文件：main.js
	用途：Ensemble 官网交互 · 主题切换 / 移动菜单 / 滚动进入动画 / 组件交互
	说明：全部用 IntersectionObserver,不监听 scroll 事件;尊重 prefers-reduced-motion。
	作者：Charles
	日期：2026-08-10
*/
(function () {
	"use strict";

	var root = document.documentElement;
	var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	/* ---------------- 主题切换(持久化) ---------------- */
	var toggle = document.querySelector(".theme-toggle");
	if (toggle) {
		toggle.addEventListener("click", function () {
			var next = root.dataset.theme === "dark" ? "light" : "dark";
			root.dataset.theme = next;
			try {
				localStorage.setItem("ensemble-theme", next);
			} catch (e) {}
		});
	}

	/* ---------------- 移动端菜单 ---------------- */
	var header = document.querySelector(".site-header");
	var menuBtn = document.querySelector(".menu-toggle");
	var mobileMenu = document.getElementById("mobile-menu");
	if (header && menuBtn && mobileMenu) {
		var setMenu = function (open) {
			header.classList.toggle("is-open", open);
			menuBtn.setAttribute("aria-expanded", String(open));
			menuBtn.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
			mobileMenu.hidden = !open;
		};
		menuBtn.addEventListener("click", function () {
			setMenu(!header.classList.contains("is-open"));
		});
		Array.prototype.forEach.call(mobileMenu.querySelectorAll("a"), function (a) {
			a.addEventListener("click", function () {
				setMenu(false);
			});
		});
	}

	/* ---------------- 顶部滚动态(哨兵观察,避免 scroll 监听) ---------------- */
	var sentinel = document.getElementById("scroll-sentinel");
	if (sentinel && header && "IntersectionObserver" in window) {
		new IntersectionObserver(function (entries) {
			header.classList.toggle("is-scrolled", !entries[0].isIntersecting);
		}).observe(sentinel);
	}

	/* ---------------- 滚动进入动画 ---------------- */
	var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
	reveals.forEach(function (el) {
		var d = el.getAttribute("data-delay");
		if (d) el.style.setProperty("--reveal-delay", d + "ms");
	});

	var reveal = function (el) {
		el.classList.add("is-in");
	};
	var revealAll = function () {
		reveals.forEach(reveal);
	};
	var inViewport = function (el) {
		var r = el.getBoundingClientRect();
		return r.top < window.innerHeight && r.bottom > 0;
	};

	if (prefersReduced || !("IntersectionObserver" in window)) {
		revealAll();
	} else {
		var ioFired = false;
		try {
			var ro = new IntersectionObserver(
				function (entries, obs) {
					ioFired = true;
					entries.forEach(function (entry) {
						if (entry.isIntersecting) {
							reveal(entry.target);
							obs.unobserve(entry.target);
						}
					});
				},
				{ threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
			);
			reveals.forEach(function (el) {
				ro.observe(el);
			});

			// 兜底 1：首屏元素尽快显示。部分环境不派发 IO 的初始回调,
			// 且预览标签会冻结 requestAnimationFrame,故用 setTimeout 而非 rAF。
			setTimeout(function () {
				reveals.forEach(function (el) {
					if (inViewport(el)) reveal(el);
				});
			}, 80);

			// 兜底 2：若 IO 始终未触发(冻结或异常环境),超时后全部显示,确保内容永不隐形。
			setTimeout(function () {
				if (!ioFired) {
					document.documentElement.classList.add("reveal-instant");
					revealAll();
				}
			}, 1100);
		} catch (e) {
			revealAll();
		}
	}

	/* ---------------- 编排流程图：归一化路径长度以便描边动画 ---------------- */
	Array.prototype.forEach.call(document.querySelectorAll(".flow-edges .fe"), function (p) {
		p.setAttribute("pathLength", "1");
	});

	/* ---------------- 创建组件：工具 chips 切换 ---------------- */
	var chips = Array.prototype.slice.call(document.querySelectorAll(".builder .chip"));
	var hint = document.querySelector(".builder-hint");
	var updateHint = function () {
		if (!hint) return;
		var n = chips.filter(function (c) {
			return c.classList.contains("is-on");
		}).length;
		hint.textContent = n + " 个工具已启用";
	};
	chips.forEach(function (chip) {
		chip.addEventListener("click", function () {
			var on = chip.classList.toggle("is-on");
			chip.setAttribute("aria-pressed", String(on));
			updateHint();
		});
	});
	updateHint();

	/* ---------------- 创建组件：长期记忆开关 ---------------- */
	var sw = document.getElementById("b-mem");
	if (sw) {
		var txt = sw.querySelector(".switch-text");
		sw.addEventListener("click", function () {
			var on = sw.classList.toggle("is-on");
			sw.setAttribute("aria-checked", String(on));
			if (txt) txt.textContent = on ? "已开启" : "已关闭";
		});
	}
})();
