/* Morphix Studio — shared tool panel (on-page dock + native side panel).
   Item order is a deliberate, user-changeable shuffle (Dashboard → Workspace layouts → Tool order). */
(() => {
  'use strict';
  if (window.MorphixPanel) return;

  const LOGO =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAABCGlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGA8wQAELAYMDLl5JUVB7k4KEZFRCuwPGBiBEAwSk4sLGHADoKpv1yBqL+viUYcLcKakFicD6Q9ArFIEtBxopAiQLZIOYWuA2EkQtg2IXV5SUAJkB4DYRSFBzkB2CpCtkY7ETkJiJxcUgdT3ANk2uTmlyQh3M/Ck5oUGA2kOIJZhKGYIYnBncAL5H6IkfxEDg8VXBgbmCQixpJkMDNtbGRgkbiHEVBYwMPC3MDBsO48QQ4RJQWJRIliIBYiZ0tIYGD4tZ2DgjWRgEL7AwMAVDQsIHG5TALvNnSEfCNMZchhSgSKeDHkMyQx6QJYRgwGDIYMZAKbWPz9HbOBQAAANmUlEQVR4nNWabaxmV1XHf2vtfV6e574Md6bTltZqlWKn1oi0QAxYWkITIgxYBTQmtokBJYZP8sEEPthgYjTxk1/8UKKooNI0hIaXUEWhExAK5X0caKEFSst0Zjqd3rn3Pm/n7L2WH8557n3uvZ1KDVBcycpzznn2y/rvvdZeL+cIC3T77bfru9/9bpvf33bbbZenlA7nnFfMbBVYBVaAZWBZRIbAAKiBCijdPQKh50XKQBaRBDTuPhORKTBx9zGw1fMmsKGqG2a2GUI484EPfODkhWSU+cWb3/zmcNddd+WjR48OB4PBH4rI77r7EcNWFQ2igiCIdF3mv3Nyd54NXai/u+M4bo6ZZRHZEJFvAP965syZvzt27Nh0EYQsorrllluujyG+ryiLa3LKmFk3YDe4A+7MZ9or0bOS/4L9BZH+TkS6BdOgBA2kNh1P03Trhz72oa/NZZb5xRve8IYXF7G4V1VX27ZtgdCNJs9WtB8pOf2WQC7Kosg5nxORV37wgx88cfvtt6sAevTo0VpVvxpjfGFKKYlI9H1L9NySILh7WxRF0bbtifPnz7/k2LFjTQRMRN5SFMULZ7NZKyLFs9XnnwT1C1rMZrNUVdW1y8vLtwLviYDknH8/peRmpnuN66eN3F1SSu7utwLvkZtvvvmyoii+oaoHvFv65wTBDzuxu7uqipk9GUI4ElX1sJktm+2cSk9PsvC3L9w7YBfq9Mykiosg7v2QgguIGTyDGvcn40rbtocjsOTue53OYnNAwTMw6c/viGCIJMwLjBrB+KHW0R0XAVXCeExoZlhR4KpoSuBOHi7hqh2Q/SotvY0WqroSzWxFVTGzC8yu4DNEAk24gfXmWiazFdwa6vgDnld9iQEPYzLo2v5vuyEKORM3N9k4ci1P3HgToytfSI415bknWfvyF7j40/+BtlNyWXUgnmYZVFVyzqvRzFaACwAQ3CdoXIMDf8S5zWs4PzPa1rAsbNj1bAxfx6HqXp43+hfwBBLZ76X6WUXRdoar8u23vYOTv3kLeTUiCWjBDU7d8Coev/H1HPmbP6N68jS5rBHfB8IBMbNVzTmvuDs5d553hx2zhFNSXPR2RukIk/EGnkeITwk6oRqOiDVsrb2R9SveiaFYbvu+tpvdITVkVb75p3/Fo296E9JCsd4Sx4k4TRSjRLnRsH7tL/GNP/lr2rKG1GC+e7yc87YdqLuv9H/43glzGlEceB2tXMXGxnnaHMimuClSBLQuCXWgLM6TL/l1pkfegefZvgm3AUynPPTWd3Hu+pdRnh0jBq4BNOBB8ah4ESk3Z2xc/fM8estbkdEmudOQRfYeyLK6+9I83tlhsDxD4iWEpRvYOL/FtC3JFnATUCfUYZu1LomyDr/wG+QX/BY+XcfR7fFMFN1c59Sr3sjZl99McW6Ea+xOGptHCt4pcKl4XRBHmTM3vp7xpVci00kfiO2V05c15zzcu1rZnJwmxOGLmOU1xtPIrGloZ+cBiIOKUGsHoOq5Lgg6Qa9/C7ZyObkZd+OY47MJk0OXcfK1f0DcmnXGntk5gbMjdYAAfm4Es4SWSnPRkCevuwkmI5KD2W41d/dhNLPB/MGOF3bcBa1/hac2Mid/8EU2Nx/BrUHjMgcvfxmD5asIlfVAlFBFVBPx4EXwot+j+eRfIsMSB+JkxJnX/THtymHidAMLJZiDgSSDYYE99CTp376NPzWGOhKuuhh5xS9y/sUv5+KPvhfPuVND+l3tVGio7l7vM97cImGVSb6Cbz34KZ46ewLLLe5KajY4851/Z3z+u5TLA7QUtApopWgdwVr06tfC6s9g7RSaGdODl7H+q68hjMa4K+ROeJJDGbAHz9Le+TVsfYwPClyF9MBJ8qceZHLFC5gduAia/bbl7rW6e7VXt8xmSPF8vv/YaTbXHyUWq+AFEBCtgZLHT3yathkRhyWhFLRUQhkgt+RqDbvy1Vg7QZoJ56+5iXbpYnTWgAmSHcneed7NRHPsO/hyBYeGsFTASgWXrGLnzjE7N6O57GfxZor7bjvIOVeaUipzzuyw4Z4Yz4acfuI0UgxwAiIBISAOyDKXFPdTnPwHdLBMKIVQCkQlG7RTo7ns1RiRVgObV9+INs22vmMgbSbXJYf/8W+5/LP/TD68BpXCsIBhhDogqzXtaMpk+RCeWlJ/hM7Z3cvo7nGeefXaTxDYHBnNrCVIxL2Pe3oTUckcXD1LcfqjyOxW9HlXoEXGHXIS2smM8eAahvXl5MqYHj6CTib4UJHseDJ8UFE9eopDH3k/qVziJBNsuUbEQRVUAMMLZVoOdzJD37EBMyt0DmCPbjGdAq50uXn/64pbJOqUEFra0Tp+6tOEpQoELDttC80kMckDJoNfZvr8I+S4Cm3q0/pu9a0oWDl2D7J+DmmnFO06vlzjg4gPIz6IMChgWNAOhli2fb7F3aOamcyFXvwzeQFaIVoiUiJSIASgIEoLPsMItN/7JCIZR0mt0zTQTGG6Bev1dUwvfTHS5k741Ou+KzpuWfrsJ8ixgMmIkMb48gDqAuqyE74uYFCQh8N9C9xfS8w5Sx8LbQcZ5hk8oqFEaDtjw7uI1EtUDc8zXCuak18nP/UIHLiStpnQzITJFKYbE2b1dawemqHTcVd4yQ7J8DCkfORhim8dJxUVOp0Q8gSGJWgDIXQq5AaDiJUB60OdxeDOzFQXKw/u3h1V3vmEoBVBy46lIGiJaklQxz3jEsjjc4wf+i8ySjMzZhNnOoHpVkOqD5Orw0jTQOpOH9qMh5L6+OeRzXVMA54TkDoDriMMItS9GtURxHGzrtyy67Q01N13xUC+4NQ01GioUK0IYQ6mQiRut0eU89+8l9GW0TbKdOKMR047g3KpJXiCRCd8ciSDNJnq65/D5jFONgjSCVsFvIp4HaHqAbBf/+cxUVwEsL01ZEBRLRHKviJggKFeIxK7Y4wEUmCnT3D6+9+jqi5mMnImW04xTCwdbPAWpHA89eojJeHcE8SHj5NCgeeEWMYL7YRNEWLoEhmnAxRk24gXVcj7Eygt2kBHnVFqqFCf4Ugfk2fcC0RCt1tY5yNGj5PPfpONS1fxasbyJUJRZxDwtve82aF10Ir4va/CE49hZY1nQ7LhQTphm9ABUMENqCKubIf7iwByzlndPe33xI5IIIQKDSUaKqRnDTXMVWheA0hTypOfAS3QoqEcpvlWduFCz5IMiFRf+U9oJjiyfa4TtVOZKnRcKpQBSoGgmHfz7bGBVs2s2Z/IdCq0bcBaEOfXoUQk4t7bS05krQiPfAIdnwEpu/S5J8mOpI6hQM+eovjSPeRYYyl1guXc7UCpUCgUAYqIFAHKzh159m37XFD5VnPOs92hRMegSKg7P9D7A+2NWCUstE1kClj/DvG7H8XLFXYhsO6AoUl4sUL5+bvh8YfIoej6zucLAqV0QhcBii7BIYJLr0J5dyiRUmrUzKZPZ+HS74D2K6+hd2qh6gx3VwqasVATj/89unUSYt2d4b1jkTaDVOjZxyjvvQMr6j39DVeBAjyGLjOLAY+hsyOVbo79md5UzWyyzwbcumKKKhoCGiJB47ZKiYTd+mgZkxI2HyPe9xd4HIAGsASWcFOQAdXH/hyefBQLJW55ob93KqT0qx4gKhK3S9ZdG9/ts4BJBMbzJHm7tfUN5nUrgL7ULRIQ0d4HGDtlFINiBX3owxTlKunX3gWDQ13Xdovinneix+8m1wcgtQtG0ntc7W+jdGGX7NS2XNhefeYRQwdiHFNKI1XdAyDjPs/59pLjGGZpDwC6weMyHP8nwqkv4T/36m7ERz4JT/w3uVrdLfwcQEqdnzHr4keV7rlq98ysM/gFACKCu49iznmrR7SwXwLNCWRv6dAThApmJ7CcQZ+urNjtBGcfQE59tesW6864c9q/HtoVuoov3s/kjb/d5RudQF0Mpkq8/wtkVTznvQC2VEQ2d9tAwhni48/iW3dDuAR0CXQI8VKY3IdtfQiXYRcP7a8U4JbwUGP1Glav4aHGc3r6timRV1ap3vteys/dhw8qvAgdVwX1hz9Meffd2MoKnrbHkN4PbMra2tprVPUedhU2pV9ZQ5ZvQQc3gER8+hVs806wMUhxARX7P5AqzGYwHDJ9+9tpb7oJcqL8+Mep7rijkyeExYKvS1eBOCpra2uvAD6ze8QdLG6bCBEXBW8QWQIJPcAfUSXefVuVZGMDr6quYt00+IED27awt9Dr7q+MZjaiSzf2VKh7ELLap3KA1J2xbTuqH+GbnJw7AQ8e3NZzlpe75znvAN0hAzZj0zRnYowjEVlllxr1Ai4WVn/cb57cd4SHHcH3tKIrsW+llM7EyWTy+NLS0oOq+hLvYuZneFfwU0EmImpmD04mk8cj4Gb2fnd/6f8jAMHd30934KPAoK7rrwEvoAu94nMp4TPQXLaHp9Ppi4DJHIAVRXGdqt5L9y1E96J794ux54r60jUZKIBNM7upbdsv01ePoAcRY3wp8D4RufoZBvpxm/KiTLsFcH8AuC2ldH//vy2ubqBDuaSqbwN+BzhCtyP7BvsJkdF9vfIAcKeZ3QGMFmTdpx5739JdARym+8xm8XObFWAJGIrIrs9t6HR0Xs6bA59HfZk+vQFmwNTdJ8C4F2yz540FfgJ49EIy/g8MeNJvoiR9KAAAAABJRU5ErkJggg==';
  const V = window.MorphixVectors,
    W = window.MorphixWorkspace;
  const COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7', '#111111', '#ffffff'];
  const HILITES = ['#fff59d', '#bbf7d0', '#fbcfe8', '#bae6fd'];
  const I = (d) =>
    `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    pointer: I('<path d="M6 3l12 7.5-5.2 1.6L10.5 18z" fill="currentColor"/>'),
    typing: I('<path d="M5 7V5h14v2M12 5v14M9 19h6"/>'),
    hideblk: I('<rect x="4" y="5" width="16" height="14" rx="2" stroke-dasharray="3 3"/><path d="M8 12h8"/>'),
    brush: I('<path d="M14 4l6 6-9 9H5v-6z"/><path d="M12 6l6 6"/>'),
    rub: I('<path d="M4 16l8-9 8 7-5 5H8z"/><path d="M11 20h9"/>'),
    fill: I(
      '<path d="M5 12l7-7 7 7-7 7z"/><path d="M19 15c1.4 1.7 2 2.8 2 3.6a2 2 0 01-4 0c0-.8.6-1.9 2-3.6z" fill="currentColor"/>'
    ),
    palette: I(
      '<path d="M12 3a9 9 0 100 18c1.1 0 1.5-.8 1.2-1.6-.4-1 .2-2.1 1.4-2.1H17a4 4 0 004-4c0-5-4-10.3-9-10.3z"/><circle cx="8" cy="11" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="16" cy="11" r="1" fill="currentColor"/>'
    ),
    focus: I(
      '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3"/><circle cx="12" cy="12" r="3"/>'
    ),
    caption: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 14V10l2 3 2-3v4M15 10v4"/>'),
    arrow: I('<path d="M4 20L19 5M10 5h9v9"/>'),
    forms: I('<rect x="3" y="3" width="11" height="11" rx="2"/><circle cx="16.5" cy="16.5" r="4.5"/>'),
    face: I('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 007 0M9 9.5h.01M15 9.5h.01"/>'),
    stack: I('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    shield: I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    blur: I('<circle cx="12" cy="12" r="8" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="3"/>'),
    mover: I(
      '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'
    ),
    picture: I(
      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 17l-5-5-9 8"/>'
    ),
    notes: I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    pad: I('<path d="M4 4h16v10l-6 6H4z"/><path d="M14 20v-6h6"/>'),
    design: I(
      '<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'
    ),
    inspect: I('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
    tree: I(
      '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>'
    ),
    sliders: I(
      '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/>'
    ),
    bolt: I('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    gauge: I('<path d="M4 18a8 8 0 1116 0"/><path d="M12 18l4-6"/>'),
    code: I(
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9v5a2 2 0 01-2 2M14 14c.5 1 3 1 3-.5s-3-1-3-2.5 2.5-1.5 3-.5"/>'
    ),
    devices: I(
      '<rect x="3" y="5" width="14" height="11" rx="1.5"/><rect x="13" y="10" width="8" height="10" rx="1.5"/>'
    ),
    clock: I('<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
    imgout: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15l5-5 4 4 3-3 6 6M16 8h.01"/>'),
    undo: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>'),
    redo: I('<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>'),
    trash: I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    pdf: I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>'),
    download: I('<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>'),
    kit: I(
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>'
    ),
    upload: I('<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>'),
    replay: I(
      '<path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8"/><path d="M3 3v5h5M10 9l5 3-5 3z" fill="currentColor"/>'
    ),
    keys: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    panel: I('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>'),
    more: I(
      '<rect x="3" y="9" width="18" height="6" rx="3"/><circle cx="8" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="16" cy="12" r=".6" fill="currentColor"/>'
    ),
    chev: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    free: I('<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>'),
    flow: I('<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>'),
    sun: I(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'
    ),
    moon: I('<path d="M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z"/>'),
    vlist: I('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    vgrid: I(
      '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'
    ),
    vcompact: I(
      '<path d="M4 5h4v4H4zM10 5h4v4h-4zM16 5h4v4h-4zM4 11h4v4H4zM10 11h4v4h-4zM16 11h4v4h-4zM4 17h4v3H4z"/>'
    ),
    eyedrop: I('<path d="M14 4l6 6M4 20l1-4 9-9 3 3-9 9z"/><path d="M13 5l2-2a2 2 0 013 3l-2 2"/>'),
    fonts: I('<path d="M4 19l5-14 5 14M6 14h6M16 19v-7M16 14a3 3 0 106 0 3 3 0 00-6 0"/>'),
    ruler: I('<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v4"/>'),
    eye: I('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    assets: I('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v6M9 12l3 3 3-3"/>'),
    search: I('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
    database: I(
      '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>'
    ),
    swap: I('<path d="M4 7h13l-3-3M20 17H7l3 3"/>'),
    star: I(
      '<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>'
    ),
    flask: I('<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M8 15h8"/>'),
    img2: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 17l-5-5-9 8"/></svg>',
  };

  /* [id, icon, name, key, tooltip] — default order is intentionally non-alphabetical */
  const TOOLS = [
    [
      'tool:draw',
      'brush',
      'Freehand brush',
      'B',
      'Sketch on the page in any colour and stroke width. Lift the mouse to finish a line; Esc leaves the tool.',
    ],
    [
      'tool:paint',
      'fill',
      'Color fill',
      'G',
      'Click a block to flood its background with the chosen colour, or switch to “Clear fill” to take it off again.',
    ],
    [
      'tool:text',
      'typing',
      'Live text',
      'T',
      'Type straight into the page’s own text, then style the selected words from the panel.',
    ],
    [
      'action:layers',
      'stack',
      'Layer manager',
      'L',
      'Every object you add is a layer. Reorder, bring forward, send back or delete them here — the top row is the front.',
    ],
    [
      'tool:select',
      'pointer',
      'Select & move',
      'V',
      'Click objects you added to move, resize, rotate or recolour them. Ctrl+click adds more; drag empty space to lasso.',
    ],
    [
      'tool:hide',
      'hideblk',
      'Hide block',
      'H',
      'Click any block on the page to hide it. Ctrl+Z brings it back, or use “Show hidden blocks”.',
    ],
    [
      'tool:spot',
      'focus',
      'Focus highlight',
      'S',
      'Ring an element in colour so it stands out; Dim-the-rest blurs everything that is not highlighted.',
    ],
    [
      'tool:emoji',
      'face',
      'Emoji stickers',
      'J',
      'Choose an emoji, then click the page to stamp it. Stickers can be moved, resized and rotated.',
    ],
    [
      'tool:eraser',
      'rub',
      'Stroke eraser',
      'E',
      'Rub across your drawings to cut pieces away. Rub-out size is set in the panel.',
    ],
    [
      'tool:style',
      'palette',
      'Style editor',
      'C',
      'Click an element to change its colours, size, outline and spacing without opening DevTools.',
    ],
    [
      'tool:arrow',
      'arrow',
      'Arrow marker',
      'A',
      'Drag to point at something. Afterwards drag the square ends to re-aim, or use the toolbar to rotate.',
    ],
    [
      'tool:addtext',
      'caption',
      'Text overlay',
      'N',
      'Click the page to place a floating caption. Click elsewhere to confirm; Esc finishes the tool.',
    ],
    [
      'tool:shape',
      'forms',
      'Vector shapes',
      'U',
      'Search the shape library, then drag to place a shape. Hold Shift for equal sides.',
    ],
  ];
  const ADV = [
    [
      'tool:anonymize',
      'shield',
      'Privacy shield',
      'Q',
      'Choose what to hide — e-mails, phone numbers, bank and card numbers, profile pictures — and blur it page-wide.',
    ],
    [
      'tool:image',
      'picture',
      'Image studio',
      'I',
      'Add a picture from a file, a link or the clipboard (Ctrl+V), or click an image on the page to replace it.',
    ],
    ['tool:blurElement', 'blur', 'Privacy blur', 'F', 'Choose a mask and drag to blur, frost or cover an area.'],
    [
      'tool:move',
      'mover',
      'Layout mover',
      'M',
      'Rearrange the page itself: drag a block freely, or reorder it inside its container with a landing marker.',
    ],
    [
      'tool:notepad',
      'notes',
      'Quick notes',
      'O',
      'A floating note sheet that stays open while you switch tools — with formatting, colours and tasks.',
    ],
    [
      'tool:sticky',
      'pad',
      'Sticky pad',
      'K',
      'Click the page to drop a sticky note, type on it, then move, resize or recolour it.',
    ],
  ];
  const LAB = [
    [
      'action:bench:inspect',
      'inspect',
      'CSS inspector',
      'X',
      'Click any element for its box model, matching rules and computed styles; edit declarations live.',
    ],
    [
      'tool:eyedrop',
      'eyedrop',
      'Color picker',
      '',
      'Pick any pixel on screen with the eyedropper, or read an element’s colours. Copy HEX / RGB / HSL and save to Collections.',
    ],
    [
      'action:bench:perf',
      'gauge',
      'Performance & audit',
      'P',
      'Load timings, Core Web Vitals, resource weight, DOM size and SEO / best-practice checks.',
    ],
    [
      'tool:measure',
      'ruler',
      'Pixel ruler',
      '',
      'Hover to see an element’s size. Click one element, then hover another to read the distance between them.',
    ],
    [
      'action:bench:dom',
      'tree',
      'DOM explorer',
      'Z',
      'Browse the page tree, search by selector or text, edit attributes, hide or delete nodes.',
    ],
    [
      'action:bench:a11y',
      'eye',
      'Accessibility lab',
      '',
      'Show tab order, headings, landmarks and image alt text, and simulate colour-blindness and low vision.',
    ],
    [
      'tool:fonts',
      'fonts',
      'Font finder',
      '',
      'Hover any text to see the font that really renders (not just the first in the stack), size, weight and line height.',
    ],
    [
      'action:bench:design',
      'design',
      'Design intelligence',
      'D',
      'Audit contrast, accessibility, structure and tap targets, and extract the page’s colours, fonts and spacing as tokens.',
    ],
    [
      'action:bench:assets',
      'assets',
      'Asset collector',
      '',
      'List the images, backgrounds, icons and fonts a page uses; copy their links.',
    ],
    [
      'action:pagelab',
      'flask',
      'Page lab',
      '',
      'One-click page modes: freeze motion, outline every element, grayscale, clean view, column grid and vision simulation.',
    ],
    [
      'action:bench:events',
      'bolt',
      'Event listeners',
      '',
      'Watch any event on any element, log it live, and find inline handlers.',
    ],
    [
      'action:bench:seo',
      'search',
      'SEO & content',
      '',
      'Meta and social tags, structured data, heading outline, readability and top keywords.',
    ],
    [
      'action:bench:snippets',
      'code',
      'JS snippets',
      'W',
      'Keep your own JavaScript snippets and run them on the page — only code you trust.',
    ],
    [
      'action:bench:storage',
      'database',
      'Storage inspector',
      '',
      'View and edit localStorage, sessionStorage and cookies for this site.',
    ],
    [
      'action:bench:vars',
      'sliders',
      'CSS variables',
      '',
      'List every CSS custom property on the page and change values live.',
    ],
    [
      'action:bench:swap',
      'swap',
      'Text swap',
      '',
      'Find and replace text on the page — great for mock-ups and screenshots. Undoable.',
    ],
    [
      'action:bench:collect',
      'star',
      'Collections',
      '',
      'Everything you saved: colours and fonts, ready to copy as CSS variables.',
    ],
    [
      'action:bench:resp',
      'devices',
      'Responsive preview',
      'R',
      'Preview this page at phone, tablet and desktop sizes side by side.',
    ],
  ];
  const ACTIONS = [
    [
      'action:history',
      'clock',
      'Edit history',
      'Y',
      'Every change, step by step. Click a step to return the page to that point; later steps stay recoverable until your next edit.',
    ],
    [
      'action:exportPng',
      'imgout',
      'Export image',
      '',
      'Save the visible part of the page — with your edits — as a PNG, JPG or WebP picture.',
    ],
    ['action:undo', 'undo', 'Undo', 'Ctrl+Z', 'Take back the last change.'],
    ['action:reset', 'trash', 'Clear all edits', '', 'Remove every edit and every added object on this page.'],
    [
      'action:exportPdf',
      'pdf',
      'Save as PDF',
      '',
      'Open the print dialog so you can save the page, with your edits, as a PDF.',
    ],
    ['action:redo', 'redo', 'Redo', 'Ctrl+Y', 'Bring back the change you just undid.'],
  ];
  const LIBRARY = [
    [
      'action:loadSession',
      'upload',
      'Import session',
      '',
      'Re-apply a saved session — from this extension or from a .morphix file — merging it in or replacing what is on the page.',
    ],
    [
      'action:kits',
      'kit',
      'Style kits',
      '',
      'Keep several sets of tool settings — colours, widths, fonts, blur — and switch between them in one click.',
    ],
    [
      'action:saveSession',
      'download',
      'Export session',
      '',
      'Keep every edit on this page inside the extension or download it as a .morphix file you can share.',
    ],
    [
      'action:rules',
      'replay',
      'Auto-replay rules',
      '',
      'Replay hide and style edits on every visit — for this page or the whole site.',
    ],
  ];
  const SECTIONS = [
    ['tools', 'Tools', TOOLS],
    ['advanced', 'Advanced', ADV],
    ['lab', 'Lab', LAB],
    ['actions', 'Actions', ACTIONS],
    ['library', 'Library', LIBRARY],
  ];
  const ALL = [...TOOLS, ...ADV, ...LAB, ...ACTIONS, ...LIBRARY];
  const SELECTION_KEYS = [
    ['Ctrl+Click', 'Add / remove from the selection'],
    ['Drag', 'On empty space: lasso-select'],
    ['Del', 'Delete the selection'],
    ['← ↑ ↓ →', 'Nudge (Shift = faster)'],
    ['Alt', 'Hold while dragging: no snapping'],
    ['Ctrl+C/X/V/D', 'Copy, cut, paste, duplicate'],
    ['Ctrl+A', 'Select all objects'],
  ];
  const GENERAL_KEYS = [
    ['Esc', 'Leave the current tool'],
    ['Ctrl+Z / Y', 'Undo / redo'],
    ['?', 'Open this sheet'],
  ];
  const SHORTCUT_GROUPS = [
    ['Tools', [...TOOLS, ...ADV, ...LAB].filter((r) => r[3]).map((r) => [r[3], r[2]])],
    ['General', GENERAL_KEYS],
    ['Selection', SELECTION_KEYS],
  ];
  const SHORTCUTS = [
    ...[...TOOLS, ...ADV, ...LAB, ...ACTIONS].filter((r) => r[3]).map((r) => [r[2], r[3]]),
    ...GENERAL_KEYS.map(([k, n]) => [n, k]),
    ...SELECTION_KEYS.map(([k, n]) => [n, k]),
  ];

  const CSS = `
:host,.mxp{all:initial}
.mxp{--bg:#2f3052;--card:#383a63;--chip:#44467a;--line:rgba(255,255,255,.08);--ink:#f0f1ff;--mut:#a3a7d2;--acc:#6c63ff;--acc2:#8f7fff;--tile:#3c3e6b;--key:#464880;--hov:rgba(255,255,255,.06);--glow:rgba(108,99,255,.5);--sh:0 14px 34px rgba(8,8,30,.5);
 color:var(--ink);background:linear-gradient(155deg,#4d4e8a 0%,#36375f 42%,#24253f 100%);font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif;display:block;box-sizing:border-box;width:100%;height:100%;padding:10px;overflow:hidden}
.mxp[data-theme=light]{--bg:#ffffff;--card:#f4f5ff;--chip:#e8eafb;--line:rgba(40,44,100,.1);--ink:#242650;--mut:#6a6e9c;--tile:#eff0fd;--key:#e5e7fa;--hov:rgba(80,70,220,.07);--glow:rgba(108,99,255,.35);--sh:0 14px 34px rgba(60,60,140,.2);background:linear-gradient(155deg,#dfe2ff 0%,#eef0ff 55%,#f8f8ff 100%)}
.mxp *{box-sizing:border-box}.mxp :where(button){font:inherit;color:inherit;background:none;border:0;cursor:pointer}.mxp :focus-visible{outline:2px solid #4fbaa2;outline-offset:1px;border-radius:8px}
.shell{position:relative;height:100%;display:flex;flex-direction:column;border-radius:26px;background:var(--bg);box-shadow:var(--sh);overflow:hidden}
.scroll{flex:1;min-height:0;overflow:auto;padding:0 8px 8px;scrollbar-width:thin;scrollbar-color:rgba(150,150,210,.4) transparent}.scroll[hidden]{display:none}
.hd{display:flex;align-items:center;gap:6px;padding:16px 12px 10px}.brand{display:flex;align-items:center;gap:8px;flex:1;min-width:0}.brand img{width:36px;height:36px;border-radius:12px;box-shadow:0 6px 16px var(--glow);flex:none;background:#111}.bn{min-width:0}.bn b{display:block;font-size:14px;font-weight:700;line-height:1.15;white-space:nowrap}.bn small{display:block;color:var(--mut);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ib{width:30px;height:30px;display:grid;place-items:center;border-radius:10px;background:var(--tile);color:var(--ink);flex:none;transition:filter .15s}.ib:hover{filter:brightness(1.2)}
.menu{position:absolute;right:12px;top:58px;z-index:5;min-width:210px;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--sh)}.menu button{display:flex;gap:8px;align-items:center;width:100%;padding:8px 10px;border-radius:9px;text-align:left}.menu button:hover{background:var(--hov)}.menu[hidden]{display:none}
.site{display:flex;align-items:center;gap:10px;margin:2px 6px 8px;padding:10px 12px;border-radius:16px;background:var(--tile)}.av{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:16px;color:#fff;background:linear-gradient(135deg,#f59e0b,#ec4899 55%,#6c63ff);flex:none;text-transform:uppercase}.site b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px}.site small{color:var(--mut);font-size:11px}
.st{padding:6px 12px;color:var(--mut);font-size:11.5px;min-height:26px}
.sec>button.sh{display:flex;align-items:center;gap:6px;width:100%;padding:10px 12px 6px;color:var(--mut);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase}.sh svg{transition:transform .16s}.sec.closed .sh svg{transform:rotate(-90deg)}.sec.closed .sb{display:none}.sb{padding:0 2px 6px}
.row{position:relative;display:flex;align-items:center;gap:12px;width:100%;height:42px;padding:0 8px;margin:2px 0;border-radius:14px;text-align:left;transition:background .16s}.row:hover{background:var(--hov)}
.row .ic{width:32px;height:32px;border-radius:11px;background:var(--tile);display:grid;place-items:center;flex:none;transition:background .16s,box-shadow .16s}.row .lb{flex:1;font-size:13px}
.row[aria-pressed=true]{background:rgba(108,99,255,.15);box-shadow:inset 3px 0 0 var(--acc);font-weight:600}.row[aria-pressed=true] .ic{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 6px 16px var(--glow)}
.row:disabled{opacity:.45;cursor:default}.mxp[data-density=compact] .row{height:36px}.mxp[data-density=compact] .row .ic{width:28px;height:28px}
.cnt{font-size:10.5px;min-width:18px;padding:0 5px;border-radius:99px;background:var(--chip);color:var(--ink);text-align:center}
kbd{font:10.5px ui-monospace,Menlo,Consolas,monospace;min-width:20px;height:20px;padding:0 5px;display:grid;place-items:center;border-radius:6px;background:var(--key);color:var(--mut);white-space:nowrap}.row[aria-pressed=true] kbd{background:rgba(255,255,255,.16);color:inherit}
.mxp[data-view=grid] .sb{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 4px 8px}.mxp[data-view=grid] .row{flex-direction:column;height:auto;gap:6px;padding:12px 4px 8px;margin:0;text-align:center;background:var(--tile);box-shadow:none}.mxp[data-view=grid] .row .ic{width:42px;height:42px;border-radius:14px;background:var(--chip)}.mxp[data-view=grid] .row .lb{flex:none;font-size:11px;line-height:1.2;width:100%}.mxp[data-view=grid] .row[aria-pressed=true]{background:rgba(108,99,255,.2);box-shadow:0 0 0 1.5px var(--acc) inset}.mxp[data-view=grid] .row kbd{display:none}
.mxp[data-view=compact] .sb{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:0 4px 8px}.mxp[data-view=compact] .row{height:auto;padding:6px 0;margin:0;justify-content:center;box-shadow:none;background:transparent}.mxp[data-view=compact] .row .ic{width:40px;height:40px;border-radius:13px;background:var(--tile)}.mxp[data-view=compact] .row .lb,.mxp[data-view=compact] .row kbd{display:none}.mxp[data-view=compact] .row[aria-pressed=true]{box-shadow:none;background:transparent}
.mxp[data-view=grid] .cnt,.mxp[data-view=compact] .cnt{position:absolute;top:4px;right:6px}
.mxp[data-view=grid] .card,.mxp[data-view=compact] .card{grid-column:1/-1}
.card{margin:4px 2px 8px;padding:14px;border:1px solid var(--line);border-radius:18px;background:var(--card)}.card[hidden]{display:none}.card p{margin:0 0 8px}
.lab{display:block;margin:10px 0 7px;color:var(--mut);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase}.lab:first-child{margin-top:0}
.sw{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sw button,.sw label.rb{width:18px;height:18px;border-radius:50%;border:1px solid rgba(160,160,210,.4);position:relative;flex:none;cursor:pointer;display:block}.sw button[aria-pressed=true],.sw label.rb[data-on=true]{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--acc)}
.sw .none{background:linear-gradient(135deg,transparent 45%,#ef4444 45% 55%,transparent 55%),var(--chip)}.rb{background:conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}.rb input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
.sm2{width:30px;height:24px;border-radius:7px;background:var(--chip);display:grid;place-items:center;color:var(--ink);font-size:12px}
.fmt{display:flex;gap:2px;align-items:center;margin-bottom:8px;flex-wrap:nowrap}.fmt button{min-width:24px;height:26px;border-radius:7px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;padding:0 3px;font-size:13px}.fmt button:hover{background:var(--hov)}.fmt button[aria-pressed=true]{background:var(--acc);color:#fff}.fmt .sep{width:1px;height:18px;background:var(--line);margin:0 2px}.fmt .num{min-width:22px;text-align:center}
.rng{display:flex;align-items:center;gap:10px;margin:6px 0}.rng>span:first-child{width:52px}.rng>span:first-child:empty{display:none}.rng output{width:38px;text-align:right;color:var(--acc2);font-variant-numeric:tabular-nums}
.prv{width:26px;height:22px;display:grid;place-items:center;flex:none}.prv i{display:block;border-radius:50%}.prv .aa{font-weight:800}
input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:5px;border-radius:99px;background:linear-gradient(90deg,var(--acc) var(--p,0%),var(--chip) var(--p,0%));outline-offset:4px;min-width:0}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:15px;height:15px;border-radius:50%;background:#fff;border:3px solid var(--acc)}input[type=range]::-moz-range-thumb{width:11px;height:11px;border-radius:50%;background:#fff;border:3px solid var(--acc)}
.seg{display:flex;gap:6px}.seg button{flex:1;height:32px;border-radius:10px;background:var(--chip);color:var(--ink);border:1px solid transparent;font-size:12.5px}.seg button[aria-pressed=true]{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;box-shadow:0 5px 12px var(--glow)}
.seg.sq button{height:38px;background:transparent;border:1px solid var(--line);display:grid;place-items:center}.seg.sq button[aria-pressed=true]{background:linear-gradient(135deg,var(--acc),var(--acc2));border-color:transparent}
.big2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.big2 button{display:grid;gap:4px;justify-items:center;padding:12px 6px;border-radius:14px;border:1px solid var(--line);background:var(--tile);font-weight:600}.big2 button[aria-pressed=true]{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc) inset}
.hint{color:var(--mut);font-size:12px;margin:8px 0 0}.hint.bulb:before{content:"💡 "}.hint.small{font-size:11.5px}
.chipbox{font:11.5px ui-monospace,Menlo,Consolas,monospace;padding:7px 9px;border-radius:9px;background:var(--chip);margin-bottom:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.btn{width:100%;height:36px;border-radius:12px;background:var(--chip);color:var(--ink)}.btn.p{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;font-weight:600;box-shadow:0 6px 14px var(--glow)}.btn.danger{background:#9f1d1d;color:#fff}.btn:disabled{opacity:.5;cursor:default}.btn:enabled:hover{filter:brightness(1.1)}.btns{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.btns .btn{flex:1;min-width:80px;height:32px;font-size:12px}
.tgl{width:38px;height:22px;border-radius:99px;background:var(--chip);position:relative;flex:none}.tgl:after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#cfd2f0;transition:left .16s}.tgl[aria-pressed=true]{background:var(--acc)}.tgl[aria-pressed=true]:after{left:19px;background:#fff}
.fm{display:flex;align-items:center;justify-content:space-between;margin:12px 0 6px}
.chk{display:flex;align-items:center;gap:10px;width:100%;padding:6px 2px;text-align:left}.chk i{width:18px;height:18px;border-radius:6px;border:1.5px solid var(--mut);display:grid;place-items:center;flex:none;font-style:normal;color:#fff;font-size:12px}.chk[aria-checked=true] i{background:var(--acc);border-color:var(--acc)}
.srch,.inp{width:100%;height:34px;padding:0 12px;border:1px solid var(--line);border-radius:11px;background:var(--chip);color:var(--ink);font:inherit}.srch{margin:8px 0}
.inline{display:flex;gap:6px;align-items:center}.inline .inp{flex:1}.inline .btn{width:auto;padding:0 14px}.sfx{color:var(--mut);white-space:nowrap}
.dz{display:grid;gap:4px;justify-items:center;padding:22px 10px;border:1.5px dashed var(--line);border-radius:16px;text-align:center;color:var(--mut);cursor:pointer}.dz.over,.dz:hover{border-color:var(--acc);color:var(--ink)}.dz b{color:var(--ink)}
.ebig{display:flex;gap:10px;align-items:center}.ebig .pv{width:40px;height:40px;border-radius:11px;background:var(--chip);display:grid;place-items:center;font-size:22px}
.eg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;max-height:190px;overflow:auto;margin-top:6px}.eg button{height:32px;font-size:19px;border-radius:8px}.eg button:hover{background:var(--hov)}.eg h4{grid-column:1/-1;margin:8px 0 2px;font:10.5px/1 inherit;letter-spacing:.1em;color:var(--mut);text-transform:uppercase}
.layer{display:flex;align-items:center;gap:6px;padding:5px 4px;border-radius:8px}.layer:hover{background:var(--hov)}.layer b{width:20px;color:var(--mut)}.layer span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.layer button{width:22px;height:22px;border-radius:6px}.layer button:hover{background:var(--chip)}.layer[data-sel=true]{background:var(--chip)}
.hist{padding:5px 6px;border-radius:8px;cursor:pointer;display:flex;gap:8px}.hist:hover{background:var(--hov)}.hist.undone{opacity:.4}.hist.cur{background:var(--chip)}.list{max-height:200px;overflow:auto}.empty{color:var(--mut);font-style:italic}
.cswatch{display:flex;gap:8px;align-items:center;margin:6px 0}.cswatch i{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);flex:none}.cgrid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:6px}.cgrid button{aspect-ratio:1;border-radius:9px;border:1px solid var(--line)}
.kgroup{margin:10px 0 4px;color:var(--mut);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase}.krow{display:flex;gap:10px;align-items:center;padding:3px 0}.krow kbd{min-width:58px;justify-content:center;color:var(--acc2)}.krow span{flex:1}
.rst{margin:8px 6px 0;padding:10px 12px;border-radius:16px;background:var(--card);border:1px solid var(--acc)}.rst p{margin:0 0 8px}.rst .seg button{height:28px}
.promo{margin:12px 4px 6px;padding:16px 14px;border-radius:22px;background:linear-gradient(135deg,#0b826a,#8b7bff);color:#fff;box-shadow:0 14px 28px var(--glow)}.promo svg{opacity:.9}.promo b{display:block;margin:6px 0 2px;font-size:14px}.promo p{margin:0 0 10px;font-size:11.5px;color:rgba(255,255,255,.8)}.promo button{width:100%;height:34px;border-radius:12px;background:#fff;color:#4338ca;font-weight:700}.promo button:hover{filter:brightness(.95)}
.foot{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;margin-top:4px;border-top:1px solid var(--line);color:var(--mut);font-size:11px}.foot a{color:var(--acc2);cursor:pointer;text-decoration:underline}.div{height:1px;background:var(--line);margin:6px 8px}
.tip{position:fixed;z-index:9;width:250px;padding:12px 14px;border-radius:14px;background:#2b2c4a;color:#eef0ff;border:1px solid rgba(255,255,255,.08);box-shadow:var(--sh);pointer-events:none}.tip[hidden]{display:none}.tip b{display:block;margin-bottom:4px;font-size:13px}.tip span{font-size:12.5px;line-height:1.45;color:#c9ccee}
.noconn{padding:18px 16px}.noconn p{color:var(--mut);margin:6px 0 12px}.noconn .btn{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff;font-weight:600}
.mxp{--bg:#20212d;--card:#272936;--chip:#343645;--tile:#303240;--key:#353746;--mut:#b0b3c5;--ink:#f5f5fb;--acc:#615add;--acc2:#aeaaff;--line:#ffffff1a;--glow:transparent;background:var(--bg);padding:0}
.mxp[data-theme=light]{--bg:#fff;--card:#fafafe;--chip:#eeeff6;--tile:#f3f4fa;--ink:#212330;--mut:#606575;--acc:#5650cc;--acc2:#514ac7;--glow:transparent;background:var(--bg)}
.mxp [hidden]{display:none!important}.mxp .shell{border-radius:0;box-shadow:none}.mxp .card{border-radius:10px;padding:13px}
.mxp .brand img{height:26px;width:26px;border-radius:7px}.mxp .bn small{display:none}.mxp .promo{box-shadow:none;background:var(--card);color:var(--ink);border-radius:9px;padding:10px;font-size:12px}.mxp .promo svg,.mxp .promo p{display:none}.mxp .promo b{font-size:12px;margin:0 0 7px}.mxp .promo button{background:var(--chip);color:var(--ink);border-radius:6px;height:30px}.mxp .bn b{font-size:13px}
.mxp .hd{padding:12px 10px}.mxp .ib{width:27px;height:27px;border-radius:6px}
.mxp .btn,.mxp .seg button,.mxp .inp,.mxp .srch{border-radius:7px}.mxp .seg{flex-wrap:wrap;gap:4px}.mxp .seg button{white-space:nowrap}
.mxp .btn.p,.mxp .seg button[aria-pressed=true],.mxp .row[aria-pressed=true] .ic{background:var(--acc)}
.mxp .btn{margin-block:3px}.mxp .btns .btn{margin:0}.mxp .lab{letter-spacing:.055em;font-weight:600;font-size:10px;margin:13px 0 7px}
.mxp .row{border-radius:7px}.mxp .row .ic{border-radius:7px}.mxp .hint.bulb:before{content:none}.mxp .site{padding:9px;border-radius:9px}
.mxp .av{background:var(--chip);color:var(--ink);font-size:13px;width:29px;height:29px}.mxp .tip{border-radius:9px;background:#1c1d29}
.mxp .sw{gap:7px}.mxp .sw button,.mxp .sw label.rb{width:17px;height:17px}
.mxp .btn:hover,.mxp .ib:hover{filter:brightness(1.12)}.mxp .chk[aria-checked=false] i{color:transparent}
.mxp .mx-tools{display:flex;gap:4px;align-items:center;padding:6px 10px;border-block:1px solid var(--line)}
.mxp .mx-tools button{font-size:12px}.mxp .mx-stop{display:inline-flex;gap:7px;align-items:center;padding:7px 9px;border-radius:6px;background:var(--tile);margin-left:auto}
.mxp .mx-stop:before{content:"";display:block;width:9px;height:9px;background:currentColor;border-radius:2px}
.mxp .mx-head{display:flex;gap:10px;align-items:center;justify-content:space-between;padding-bottom:9px;margin-bottom:11px;border-bottom:1px solid var(--line)}
.mxp .mx-head b{font-size:13px}.mxp .defaults{font-size:11.5px;color:var(--acc2);padding:3px}.mxp .defaults:hover{text-decoration:underline}
.mxp .catalog{display:grid;grid-template-columns:repeat(auto-fill,minmax(34px,1fr));gap:4px;max-height:165px;overflow:auto;scrollbar-width:thin;padding:2px}
.mxp .catalog button,.mxp .glyph{height:34px;display:grid;place-content:center;border-radius:6px}
.mxp .catalog button{background:var(--tile);padding:0;border:1px solid transparent}
.mxp .catalog svg{width:23px;height:23px;overflow:visible}
.mxp .arrset{grid-template-columns:repeat(4,1fr)}.mxp .arrset svg{width:42px;height:24px}
.mxp .catalog button:hover,.mxp .glyph:hover:not(:disabled){background:var(--hov);color:var(--ink)}
.mxp .catalog button[aria-pressed=true],.mxp .glyph[aria-pressed=true]{background:#68e1bf33;color:var(--acc2);box-shadow:inset 0 0 0 1px #62cdaf77}
.mxp .sfind{display:flex;gap:6px;margin-bottom:6px}.mxp .sfind .inp{min-width:0;padding:0 7px;font-size:12px}.mxp .sfind select{width:38%}
.mxp .sfind input{flex:1}.mxp .detail{font-size:11.5px;display:flex;justify-content:space-between;margin:8px 2px;color:var(--mut)}
.mxp textarea.inp{padding:9px;height:82px;resize:vertical}.mxp .layer .pick-layer{overflow:hidden;flex:1;text-align:left;text-overflow:ellipsis;white-space:nowrap}
.mxp .strip,.mxp .drawer{display:none}.mxp .exitstrip{margin:5px auto;width:100%;justify-content:center}
.mxp[data-view=compact] .shell{display:none}.mxp[data-view=compact] .strip{display:flex;align-items:center;flex-wrap:wrap;gap:2px;padding:7px;border-radius:10px;background:var(--bg);border:1px solid var(--line)}
.mxp .glyph{padding:0;color:var(--ink);width:30px;height:30px;flex:none;font-weight:650;font-size:10px}
.mxp .glyph:disabled{opacity:.35;cursor:default}.mxp .glyph svg{width:17px;height:17px}.mxp .cut{height:17px;width:1px;background:var(--line);margin:0 3px}
.mxp .grip{display:grid;place-items:center;color:var(--mut);cursor:grab;touch-action:none;height:28px;width:14px}.mxp .grip:active{cursor:grabbing}
.mxp[data-view=compact]{overflow:visible;background:transparent}
.mxp[data-view=compact] .drawer{display:block;background:var(--bg);border-radius:11px;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain;padding:0}
.mxp .drawer .card{margin:0;border:none;background:transparent;padding:14px}.mxp .drawer .st:empty{display:none}
.mxp.floating[data-view=compact]{position:fixed;top:14px;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 22px);height:auto;pointer-events:none}
.mxp.floating .strip,.mxp.floating .drawer{pointer-events:auto;box-shadow:0 5px 24px #090d2224,0 1px 4px #090d221a}
.mxp.floating .drawer{position:absolute;top:calc(100% + 7px);width:min(308px,94vw);max-height:min(620px,69vh);border:1px solid var(--line)}
.mxp.native[data-view=compact]{display:flex;flex-direction:column;gap:4px;padding:6px;background:var(--bg);overflow:auto}
.mxp.native .strip{background:var(--card);flex-shrink:0}.mxp.native .drawer{flex:1 0 auto}.mxp.native .grip{display:none}
.mxp .traymenu{padding:6px}.mxp .traymenu button{display:flex;align-items:center;gap:10px;width:100%;padding:9px;border-radius:6px;text-align:left}
.mxp .traymenu button:hover{background:var(--hov)}.mxp .traymenu svg{width:16px;height:16px}
.mxp .drawer .mx-head{position:sticky;top:-14px;background:var(--bg);padding:9px 0;z-index:2;margin-top:-6px}
.mxp .mx-head .defaults{margin-left:auto}.mxp .mx-head .ib{height:23px;width:23px}
.mxp .glyph:focus-visible{outline-offset:-1px}.mxp .drawer .st{padding:4px 14px 12px}.mxp .drawer .st:not(:empty){min-height:0}
.mxp .mx-empty{padding:14px 12px;color:var(--mut);font-size:12px}.mxp .mx-empty strong{color:var(--ink);font-size:14px}
.mxp .mx-empty p{line-height:1.5;margin:5px 0 14px}
.mxp .mx-empty .mx-stop{margin-top:10px}

@media(min-width:970px) and (max-width:1120px){.mxp.floating .glyph{width:26px}.mxp.floating .glyph svg{width:16px;height:16px}}
@media (prefers-reduced-motion:reduce){.mxp *{transition:none!important}}@media (forced-colors:active){.row[aria-pressed=true]{outline:2px solid Highlight}}
/* Morphix editor */
.mxp{--bg:#11171b;--card:#1a2227;--chip:#243036;--line:#2c393f;--ink:#f1f7f7;--mut:#a2b1b8;--acc:#107964;--acc2:#71e6c5;--tile:#1f2a30;--key:#243138;--hov:#2b3941;--soft:#193c36;--btntext:#112420;--tint:#a8bdfa;--warm:#f2c292;color-scheme:dark;font-family:"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums}
.mxp[data-theme=light]{--bg:#f5f8f8;--card:#fff;--chip:#e7edef;--line:#d6e0e1;--ink:#162526;--mut:#53656b;--acc:#097960;--acc2:#007560;--tile:#edf3f4;--key:#e3edef;--hov:#dae7e6;--soft:#d9f5ed;--btntext:#fff;--tint:#4a60ab;--warm:#945024;color-scheme:light}
.mxp .mx-bottom{display:none}
.mxp :focus-visible{outline-color:var(--acc2)}
.mxp.native[data-view=compact]{gap:0;padding:0;overflow:auto;scrollbar-width:thin;container-type:inline-size;color:var(--ink)}
.mxp.native[data-view=compact] .strip{display:block;position:relative;margin:0;padding:0 13px 12px;background:var(--bg);border:none;border-radius:0;flex:none;min-width:0}
.mxp.native[data-view=compact] .drawer{background:transparent;border-radius:0;flex:1 1 auto;min-height:155px;border-top:1px solid var(--line);scrollbar-color:var(--chip) transparent}
.mxp .mx-top,.mxp .mx-loc,.mxp .mx-padFoot,.mxp.native[data-view=compact] .mx-bottom{display:flex;align-items:center;gap:4px}
.mxp .mx-top{height:54px}
.mxp .mx-top img{border-radius:7px}
.mxp .mx-top b{font-size:14px;letter-spacing:-.35px;flex:1;margin-left:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mxp .mx-top .glyph,.mxp .mx-bottom .glyph{color:var(--mut)}
.mxp .mx-loc{justify-content:space-between;gap:10px;margin-bottom:11px}
.mxp .mx-origin{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:500;font-size:12px}
.mxp .mx-origin:before{content:'';display:inline-block;width:6px;height:6px;background:var(--acc2);margin:0 8px 2px 3px;border-radius:100%;box-shadow:0 0 0 3px var(--soft)}
.mxp .mx-search{width:42%;min-width:95px;display:flex;align-items:center;gap:6px;padding:0 8px;border-radius:8px;background:var(--tile);color:var(--mut);height:30px;border:1px solid var(--line)}
.mxp .mx-search:focus-within{width:60%;border-color:var(--acc2)}
.mxp .mx-search svg{width:14px;height:14px;display:block}
.mxp .mx-find{padding:0;font:inherit;font-size:12px;min-width:0;width:100%;outline:0;background:none;color:var(--ink);border:none}
.mxp .mx-find::placeholder{color:var(--mut)}
.mxp .mx-pad{max-width:100%;border-radius:13px;border:1px solid var(--line);background:var(--card);overflow:hidden;box-shadow:0 3px 14px #07121709}
.mxp .mx-pad.sizing{outline:1px solid var(--acc2);user-select:none}
.mxp .mx-palette{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,var(--tile-size,36px)),1fr));gap:3px;padding:8px;max-height:max(166px,40vh);overflow:auto;scrollbar-width:thin;scrollbar-color:var(--chip) transparent}
.mxp .mx-palette .glyph{width:100%;height:var(--tile-size);font-size:clamp(10px,calc(var(--tile-size)*.29),14px);background:var(--tile);color:var(--ink);border-radius:7px;font-weight:700}
.mxp .mx-palette .glyph svg{height:var(--glyph-size);width:var(--glyph-size)}
.mxp .mx-palette [data-cmd^="action:"]{color:var(--tint)}
.mxp .mx-palette :is([data-cmd="tool:draw"],[data-cmd="tool:emoji"],[data-cmd="tool:sticky"],[data-cmd="tool:paint"]){color:var(--warm)}
.mxp .mx-palette :is([data-cmd="tool:shape"],[data-cmd="tool:anonymize"],[data-cmd="tool:select"],[aria-label="Lab and Workbench"]){color:var(--acc2)}
.mxp .glyph[aria-pressed=true],.mxp .catalog button[aria-pressed=true],.mxp .mx-palette .glyph[aria-pressed=true],.mxp .mx-palette .glyph[aria-pressed=true]:hover{background:var(--acc2);color:var(--btntext);box-shadow:none}
.mxp .mx-palette .glyph:hover:not(:disabled):not([aria-pressed=true]){background:var(--hov);box-shadow:inset 0 0 0 1px var(--mut)}
.mxp .mx-padFoot{padding:0 2px 0 11px;color:var(--mut);font-size:11px;height:29px;border-top:1px solid var(--line)}
.mxp .mx-name{flex:1;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.mxp .mx-size{font:10.5px ui-monospace,monospace}
.mxp .mx-reset,.mxp .mx-resize{display:grid;place-items:center;padding:0;width:26px;height:28px}
.mxp .mx-reset svg{width:14px;height:14px}
.mxp .mx-resize{color:var(--acc2);cursor:nwse-resize;touch-action:none;user-select:none}
.mxp .mx-resize svg{width:19px;height:19px;pointer-events:none}
.mxp .mx-reset:hover,.mxp .mx-resize:hover{background:var(--hov)}
.mxp .mx-empty{padding:14px 13px}
.mxp .mx-summary{position:relative;text-align:left;width:100%;padding:18px 14px;display:grid;gap:5px;isolation:isolate;background:linear-gradient(120deg,#153631,#122b31);border-radius:11px;overflow:hidden;color:#bfdfd9;border:1px solid #28514b}
.mxp .mx-summary strong{font-size:16px;color:#f5fffb;letter-spacing:-.4px}
.mxp .mx-summary:hover{border-color:var(--acc2)}
.mxp .mx-art{position:absolute;inset:0 0 0 auto;width:68%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 60%)}
.mxp .mx-art svg{width:125%;height:100%;object-fit:cover;position:absolute;left:0;top:0}
.mxp .mx-caps{font-weight:600;letter-spacing:1.2px;font-size:10px;text-transform:uppercase;margin:19px 0 7px}
.mxp .mx-link{display:flex;align-items:center;color:var(--ink);width:100%;padding:9px 6px;gap:12px;font-size:13px;border-radius:7px}
.mxp .mx-link:hover{background:var(--tile)}
.mxp .mx-link svg{height:17px;width:17px;color:var(--mut)}
.mxp .mx-link span,.mxp .mx-found span{margin-right:auto}
.mxp kbd{background:var(--key);color:var(--mut);border:1px solid var(--line);border-radius:5px}
.mxp .lablink{margin-top:7px;border-top:1px solid var(--line);border-radius:0;padding-top:13px}
.mxp.native[data-view=compact] .mx-bottom{border-top:1px solid var(--line);padding:9px 13px;flex-shrink:0;background:var(--card);position:sticky;bottom:0;z-index:3}
.mxp .mx-stop{font-size:12px;font-weight:600;background:var(--chip);border-radius:7px}
.mxp .mx-stop:before{background:#fa977d}
.mxp .mx-stop:hover{background:var(--hov)}
.mxp .mx-head b{font-size:15px;letter-spacing:-.3px}
.mxp .mx-head b:before{content:'';display:inline-block;height:12px;width:3px;background:var(--acc2);border-radius:2px;margin-right:8px}
.mxp .drawer .mx-head{top:-14px;z-index:3;border-color:var(--line)}
.mxp .inp,.mxp .srch,.mxp .btn,.mxp .seg button,.mxp .catalog button{border-radius:8px}
.mxp .btn.p,.mxp .seg button[aria-pressed=true],.mxp .row[aria-pressed=true] .ic,.mxp .noconn .btn{background:var(--acc2);color:var(--btntext)}
.mxp .row[aria-pressed=true]{background:var(--soft);box-shadow:none;color:var(--acc2)}
.mxp .row .ic,.mxp .ib{background:var(--tile)}
.mxp .hd{height:55px;padding:10px 13px;background:var(--bg)}
.mxp .mx-tools{background:var(--card)}
.mxp .menu,.mxp .site,.mxp .tip{background:var(--card);border:1px solid var(--line);color:var(--ink)}
.mxp .site .av{background:var(--soft);color:var(--acc2)}
.mxp .row .lb{font-weight:500}
.mxp .scroll{scrollbar-color:var(--chip) transparent}
.mxp .sec{border-color:var(--line)}
.mxp .lab{font-size:10.5px;letter-spacing:1px}
.mxp .card{border-color:var(--line)}
.mxp .catalog{scrollbar-color:var(--mut) transparent}
.mxp .rng output{color:var(--acc2)}
/* The same layout selector follows the editor in both kinds of dock. */
.mxp.native{container-type:inline-size}
.mxp .sec.closed>.sb{display:none}
.mxp .float-end{display:flex;gap:1px;align-items:center}
.mxp .mx-hidden-groups{display:flex;flex-wrap:wrap;gap:5px;padding:8px 8px 0}
.mxp .mx-hidden-groups button{padding:4px 8px;background:var(--soft);color:var(--acc2);font-size:11px;border-radius:6px}
.mxp .mx-hidden-groups button:hover{background:var(--hov)}
.mxp .mx-palette:empty{padding:0}
.mxp .mx-modes{display:grid;grid-template-columns:1.36fr 1fr 1fr 1.1fr;gap:2px;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:3px;margin:0 0 12px}
.mxp .shell>.mx-modes{margin-inline:12px;flex:none}
.mxp .mx-modes button{display:flex;align-items:center;justify-content:center;gap:4px;padding:0;font:600 11px/28px "Segoe UI",Arial,sans-serif;border-radius:6px;color:var(--mut)}
.mxp .mx-modes svg{width:14px;height:14px}
.mxp .mx-modes button:hover,.mxp .fold-group:hover{background:var(--hov);color:var(--ink)}
.mxp .mx-modes [aria-pressed=true]{background:var(--chip);color:var(--ink)}
.mxp .mx-modes [data-mode=float],.mxp .mx-modes [aria-pressed=true] svg{color:var(--acc2)}
.mxp .mx-modes [data-mode=float]:hover{background:var(--soft)}
.mxp .bn b{overflow:hidden;text-overflow:ellipsis}
@container(max-width:287px){.mxp .mx-modes svg{display:none}.mxp .hd{gap:3px}.mxp .bn b{font-size:12px}}
.mxp.floating[data-view=compact]{top:10px;left:10px;transform:none;max-width:calc(100vw - 20px);user-select:none}
.mxp.floating[data-view=compact] .strip{gap:1px;padding:6px 14px 6px 6px;max-height:calc(100vh - 22px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--chip) transparent;border-radius:13px;background:var(--bg);box-shadow:0 10px 26px #08171c21,0 2px 6px #08171c25}
.mxp.floating .glyph{width:var(--float-tile);height:var(--float-tile);border-radius:7px}
.mxp.floating .glyph svg{width:var(--float-icon);height:var(--float-icon)}
.mxp.floating .grip{width:18px;border-radius:6px;color:var(--mut);padding:0;flex:none}
.mxp.floating .grip:hover{background:var(--chip);color:var(--ink)}
.mxp.floating .dock-btn{background:var(--soft);color:var(--acc2)}
.mxp.floating .fold-group{display:grid;place-items:center;color:var(--mut);background:var(--card);width:16px;height:24px;flex:none;padding:0;border-radius:5px}
.mxp.floating .fold-group svg{width:13px;height:13px;stroke-width:2.5}
.mxp.floating .fold-group[aria-expanded=false]{background:var(--chip);color:var(--acc2)}
.mxp.floating .fold-group[aria-expanded=false] svg{transform:rotate(-90deg)}
.mxp.floating .fold-group:hover{background:var(--hov);color:var(--ink)}
.mxp.floating .float-corner{position:absolute;right:0;bottom:0;pointer-events:auto;width:18px;height:18px;border-radius:6px;z-index:1}
.mxp.floating .float-corner svg{width:15px;height:15px}
.mxp.floating .drawer{user-select:text;scrollbar-color:var(--chip) transparent}
.mxp.floating .strip [data-group=actions],.mxp.floating .strip [data-group=library]{color:var(--tint)}
.mxp.floating .strip :is([data-cmd="tool:emoji"],[data-cmd="tool:draw"],[data-cmd="tool:sticky"]){color:var(--warm)}
.mxp.floating .strip .glyph[aria-pressed=true]{color:var(--btntext)}
.mxp.floating .strip [aria-label="Stop editing"]{color:#ed846f}
.mxp.floating .strip .glyph:hover:not(:disabled):not([aria-pressed=true]){background:var(--hov)}
@container (max-width:285px){.mxp .mx-top{gap:1px}.mxp .mx-top b{font-size:12px}.mxp .mx-loc{gap:4px}.mxp .mx-top .glyph{width:26px}.mxp .mx-palette{padding:5px}.mxp .mx-empty{padding:10px}.mxp .drawer .card{padding-inline:9px}}
`;

  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity))
      if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(c));
    return n;
  }
  const defaultOrder = () => ({
    tools: TOOLS.map((r) => r[0]),
    advanced: ADV.map((r) => r[0]),
    lab: LAB.map((r) => r[0]),
    actions: ACTIONS.map((r) => r[0]),
    library: LIBRARY.map((r) => r[0]),
  });

  function mount(host, bridge, opts = {}) {
    const root = el('div', { class: 'mxp', 'data-theme': 'dark' }),
      style = el('style');
    style.textContent = CSS;
    host.append(style, root);
    const syncers = [];
    const sync = (fn) => (syncers.push(fn), fn);
    let S = bridge.state || {};
    const cmd = (n, p) => bridge.cmd(n, p);
    const O = (s) => s.opts || {};
    const groupHeads = new Map();
    const lab = (t) => el('span', { class: 'lab' }, t),
      hint = (t, c = '') => el('p', { class: 'hint ' + c }, t);
    function swatches(key, o = {}) {
      const wrap = el('div', { class: 'sw', role: 'group', 'aria-label': o.label || key }),
        btns = [];
      if (o.none) {
        const b = el('button', {
          class: 'none',
          type: 'button',
          'aria-label': 'None',
          onclick: () => cmd('opt', { k: key, v: null }),
        });
        b.dataset.v = '';
        btns.push(b);
      }
      for (const c of COLORS) {
        const b = el('button', {
          type: 'button',
          'aria-label': c,
          style: `background:${c}`,
          onclick: () => cmd('opt', { k: key, v: c }),
        });
        b.dataset.v = c;
        btns.push(b);
      }
      const inp = el('input', {
          type: 'color',
          'aria-label': 'Custom colour',
          oninput: (e) => cmd('opt', { k: key, v: e.target.value }),
        }),
        rb = el('label', { class: 'rb' }, inp);
      wrap.append(...btns, rb);
      sync((s) => {
        const v = O(s)[key] ?? null;
        btns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v || null) === v)));
        const custom = v && !COLORS.includes(v);
        rb.dataset.on = String(!!custom);
        if (custom) inp.value = v;
      });
      return wrap;
    }
    function hilites(key) {
      const wrap = el('div', { class: 'sw' });
      const btns = HILITES.map((c) => {
        const b = el('button', {
          type: 'button',
          'aria-label': 'Marker ' + c,
          style: `background:${c}`,
          onclick: () => cmd('opt', { k: key, v: c }),
        });
        b.dataset.v = c;
        return b;
      });
      wrap.append(
        ...btns,
        el('button', {
          type: 'button',
          class: 'none',
          'aria-label': 'No marker',
          onclick: () => cmd('opt', { k: key, v: null }),
          html: '<span style="font-size:10px">∅</span>',
        })
      );
      sync((s) => btns.forEach((b) => b.setAttribute('aria-pressed', String(O(s)[key] === b.dataset.v))));
      return wrap;
    }
    function slider(label, key, min, max, unit = '', step = 1, o = {}) {
      const out = el('output'),
        inp = el('input', { type: 'range', min, max, step, 'aria-label': label || key });
      const prv = o.preview
        ? el('span', { class: 'prv' }, o.preview === 'dot' ? el('i') : el('span', { class: 'aa' }, 'Aa'))
        : null;
      const paint = (s) => {
        inp.style.setProperty('--p', ((inp.value - min) / (max - min)) * 100 + '%');
        out.textContent = inp.value + unit;
        if (prv) {
          const v = +inp.value;
          if (o.preview === 'dot') {
            const i = prv.firstChild,
              d = Math.max(3, Math.min(20, v * (o.scale || 1)));
            i.style.width = i.style.height = d + 'px';
            i.style.background = O(s || S)[o.colorKey || 'color'] || '#ef4444';
          } else {
            const a = prv.firstChild;
            a.style.fontSize = Math.max(11, Math.min(24, v / 2 + 8)) + 'px';
            a.style.color = O(s || S)[o.colorKey || 'textColor'] || '#ef4444';
          }
        }
      };
      inp.addEventListener('input', () => {
        paint();
        if (key === 'cols' || key === 'gutter') return;
        cmd(o.sel ? o.sel : 'opt', o.sel ? { k: key, v: +inp.value, live: true } : { k: key, v: +inp.value });
      });
      if (o.sel) inp.addEventListener('change', () => cmd(o.sel, { k: key, v: +inp.value, commit: true }));
      sync((s) => {
        if (root.getRootNode().activeElement === inp && inp.matches(':active')) return;
        const v = o.read
          ? o.read(s)
          : o.sel === 'selStyle'
            ? s.selection?.[key]
            : o.sel === 'selSet'
              ? s.selInfo?.[key]
              : O(s)[key];
        if (v != null) inp.value = v;
        paint(s);
      });
      return el('div', { class: 'rng' }, el('span', {}, label), inp, prv, out);
    }
    const isHtml = (t) => typeof t === 'string' && t.startsWith('<');
    const segBtns = (key, list, cls = '') => {
      const box = el('div', { class: 'seg ' + cls, role: 'group' });
      list.forEach(([v, t]) => {
        const b = el(
          'button',
          {
            type: 'button',
            'aria-label': isHtml(t) ? String(v) : null,
            onclick: () => cmd('opt', { k: key, v }),
            html: isHtml(t) ? t : null,
          },
          isHtml(t) ? null : t
        );
        b.dataset.v = String(v);
        box.append(b);
      });
      sync((s) =>
        [...box.children].forEach((b) => b.setAttribute('aria-pressed', String(String(O(s)[key]) === b.dataset.v)))
      );
      return box;
    };
    const check = (key, text) => {
      const b = el(
        'button',
        { type: 'button', class: 'chk', role: 'checkbox', onclick: () => cmd('opt', { k: key, v: !O(S)[key] }) },
        el('i', {}, '✓'),
        text
      );
      sync((s) => b.setAttribute('aria-checked', String(!!O(s)[key])));
      return b;
    };
    const btn = (t, f, cls = 'btn') => el('button', { type: 'button', class: cls, onclick: f }, t);
    const selSw = (key) => {
      const w = el('div', { class: 'sw' });
      for (const c of COLORS)
        w.append(
          el('button', {
            type: 'button',
            'aria-label': c,
            style: `background:${c}`,
            onclick: () => cmd('selStyle', { k: key, v: c, commit: true }),
          })
        );
      w.append(
        el(
          'label',
          { class: 'rb' },
          el('input', {
            type: 'color',
            'aria-label': 'Custom colour',
            onchange: (e) => cmd('selStyle', { k: key, v: e.target.value, commit: true }),
          })
        ),
        el('button', {
          type: 'button',
          class: 'sm2',
          'aria-label': 'Reset',
          title: 'Reset',
          html: '↺',
          onclick: () => cmd('selStyle', { k: key, v: null, commit: true }),
        })
      );
      return w;
    };
    const fmtBtn = (h, label, c, extra = {}) =>
      el('button', {
        type: 'button',
        'aria-label': label,
        html: h,
        onmousedown: (e) => e.preventDefault(),
        onclick: () => cmd('fmt', { c, ...extra }),
      });
    const fileToData = (f) =>
      new Promise((res, rej) => {
        if (!/^image\//.test(f.type) || f.size > 8e6) return rej(new Error('Choose an image under 8 MB'));
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(f);
      });
    const nameInput = (ph, aria) =>
      el('input', { class: 'inp', placeholder: ph, 'aria-label': aria, maxlength: '60' });
    const ic = (h) =>
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${h}</svg>`;

    /* ---- cards ---- */
    const cards = {};
    const C = (id, ...k) => (cards[id] = el('div', { class: 'card', hidden: true }, k));
    C(
      'tool:draw',
      lab('Ink'),
      swatches('color'),
      lab('Stroke width'),
      slider('', 'thick', 1, 40, '', 1, { preview: 'dot' }),
      lab('Opacity'),
      slider('', 'inkOpacity', 10, 100, '%'),
      btn('Clear all drawings', () => cmd('clearInk'))
    );
    C(
      'tool:paint',
      lab('Fill color'),
      swatches('color'),
      lab('Mode'),
      segBtns('paintMode', [
        ['paint', 'Paint'],
        ['clear', 'Clear fill'],
      ]),
      hint('Click a block on the page.', 'bulb')
    );
    C(
      'tool:text',
      el(
        'div',
        { class: 'fmt' },
        fmtBtn('<b>B</b>', 'Bold', 'bold'),
        fmtBtn('<i>I</i>', 'Italic', 'italic'),
        fmtBtn('<u>U</u>', 'Underline', 'underline'),
        fmtBtn('<s>S</s>', 'Strikethrough', 'strike'),
        el('span', { class: 'sep' }),
        fmtBtn('A−', 'Smaller', 'size', { d: -1 }),
        el('span', { class: 'num' }, '16'),
        fmtBtn('A+', 'Larger', 'size', { d: 1 }),
        el('span', { class: 'sep' }),
        fmtBtn('<span style="font-size:15px">☺</span>', 'Insert emoji', 'emoji'),
        el('span', { class: 'sep' }),
        fmtBtn('T<sub>x</sub>', 'Clear formatting', 'clear')
      ),
      lab('Ink'),
      swatches('textColor', { label: 'Ink' }),
      lab('Marker'),
      hilites('hilite'),
      hint('Click a text block on the page, select words, then format.', 'small')
    );
    const layerList = el('div', { class: 'list' });
    C('action:layers', lab('Layers'), hint('Top row = front. New objects land on top.'), layerList);
    sync((s) => {
      layerList.textContent = '';
      const L = s.layers || [];
      if (!L.length) {
        layerList.append(
          el('p', { class: 'empty' }, 'Nothing yet — every text, shape, drawing or image you add becomes a layer.')
        );
        return;
      }
      L.forEach((l, i) =>
        layerList.append(
          el(
            'div',
            { class: 'layer', 'data-sel': String(!!l.sel) },
            el('b', {}, String(i + 1)),
            el(
              'button',
              {
                class: 'pick-layer',
                title: 'Select ' + l.label,
                onclick: () => cmd('layer', { id: l.id, a: 'select' }),
              },
              l.label
            ),
            ...[
              ['front', '⤒', 'To front'],
              ['up', '↑', 'Forward'],
              ['down', '↓', 'Backward'],
              ['back', '⤓', 'To back'],
              ['del', '✕', 'Delete'],
            ].map(([a, g, t]) =>
              el(
                'button',
                { type: 'button', title: t, 'aria-label': t, onclick: () => cmd('layer', { id: l.id, a }) },
                g
              )
            )
          )
        )
      );
    });
    const selInfo = el('p', { class: 'hint', style: 'margin-top:0' }, '');
    const selBtns = el(
      'div',
      { class: 'btns' },
      ...[
        ['Duplicate', 'dup'],
        ['Cut', 'cut'],
        ['Copy', 'copy'],
        ['Paste', 'paste'],
        ['To front', 'front'],
        ['To back', 'back'],
        ['Rotate 15°', 'rot'],
        ['Delete', 'del'],
      ].map(([t, a]) => btn(t, () => cmd('selAct', { a })))
    );
    const imgOnly = el(
      'div',
      { class: 'imgOnly' },
      lab('Picture rounding'),
      slider('', 'radius', 0, 50, '%', 1, { sel: 'selSet', read: () => 0 }),
      btn('Crop / finish crop', () => cmd('selAct', { a: 'crop' }))
    );
    const selOne = el(
      'div',
      {},
      lab('Opacity'),
      slider('', 'op', 5, 100, '%', 1, { sel: 'selSet' }),
      lab('Angle'),
      slider('', 'rot', -180, 180, '°', 1, { sel: 'selSet' }),
      imgOnly
    );
    const editNote = btn('Edit note text', () => cmd('editSticky'), 'btn p');
    sync((s) => (editNote.hidden = s.selInfo?.type !== 'sticky'));
    C(
      'tool:select',
      selInfo,
      editNote,
      check('snap', 'Snap to nearby objects'),
      btn('Move page elements', () => cmd('tool', { id: 'tool:move' })),
      selBtns,
      selOne,
      hint('Ctrl+click adds · drag empty space to lasso · hold Alt to stop snapping · arrows nudge.', 'small')
    );
    sync((s) => {
      const i = s.selInfo;
      selInfo.textContent = i
        ? i.n === 1
          ? `1 ${i.type || 'object'} selected`
          : `${i.n} objects selected`
        : 'Nothing selected. Click an object you added, or drag a box around several.';
      selOne.style.display = i && i.n === 1 ? '' : 'none';
      selBtns.querySelectorAll('button').forEach((b, k) => (b.disabled = !i && k !== 3));
      imgOnly.style.display = i && i.type === 'image' ? '' : 'none';
    });
    const hideInfo = hint('', '');
    hideInfo.style.marginTop = '0';
    const hideBtn = btn('Show hidden blocks', () => cmd('hideRestore'));
    C('tool:hide', hideInfo, hideBtn, hint('Click any block on the page. Ctrl+Z undoes the last one.', 'bulb'));
    sync((s) => {
      const n = s.hiddenCount || 0;
      hideInfo.textContent = n ? `${n} block${n > 1 ? 's' : ''} hidden on this page.` : 'No blocks hidden yet.';
      hideBtn.disabled = !n;
    });
    const focusTgl = el('button', {
      type: 'button',
      class: 'tgl',
      role: 'switch',
      'aria-label': 'Dim the rest',
      onclick: () => cmd('opt', { k: 'focus', v: !O(S).focus }),
    });
    const inten = el(
      'div',
      { class: 'seg' },
      ...[
        ['soft', 'Soft', 6],
        ['balanced', 'Balanced', 16],
        ['deep', 'Deep', 28],
      ].map(([v, t, n]) => {
        const b = el(
          'button',
          {
            type: 'button',
            onclick: () => {
              cmd('opt', { k: 'intensity', v });
              cmd('opt', { k: 'focusBlur', v: n });
            },
          },
          t
        );
        b.dataset.v = v;
        return b;
      })
    );
    const dashChk = check('spotDash', 'Dashed ring');
    C(
      'tool:spot',
      lab('Ring color'),
      swatches('spotColor'),
      lab('Ring width'),
      slider('', 'spotWidth', 1, 10, 'px'),
      dashChk,
      hint('Click an element to ring it; click again to remove.', 'bulb'),
      el('div', { class: 'div' }),
      el('div', { class: 'fm' }, lab('Dim the rest'), focusTgl),
      hint('Everything except ringed elements is blurred.', 'small'),
      lab('Strength'),
      inten,
      slider('', 'focusBlur', 2, 30),
      btn('Remove all rings', () => cmd('spotClear'))
    );
    sync((s) => {
      focusTgl.setAttribute('aria-pressed', String(!!O(s).focus));
      [...inten.children].forEach((b) => b.setAttribute('aria-pressed', String(O(s).intensity === b.dataset.v)));
    });
    const EMO = {
      Faces:
        '😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 🤑 🤗 🤭 🤔 😐 😑 😶 🙄 😏 😴 😎 🤓 🧐 😕 😟 😮 😲 😳 🥺 😢 😭 😱 😖 😤 😡 🤯 🥳'.split(
          ' '
        ),
      Gestures: '👍 👎 👌 ✌️ 🤞 🤟 🤘 👈 👉 👆 👇 ☝️ ✋ 👋 👏 🙌 🙏 💪 🤝'.split(' '),
      Symbols: '❤️ 🧡 💛 💚 💙 💜 🖤 💯 ✅ ❌ ⭐ 🌟 ✨ 🔥 💡 ⚠️ ❓ ❗ 💬 📌 📍 🔒 🔔 🎯 🚀 🏁'.split(' '),
      Things: '🐶 🌵 🍏 ⚽ 🚗 🧭 🎁 🎉 📷 💻 📱 ✏️ 📎 📅 🔍 💰 🏆 🎵'.split(' '),
    };
    const eqs = el('input', {
        class: 'srch',
        placeholder: 'Find an emoji…',
        'aria-label': 'Find an emoji',
        type: 'search',
      }),
      egrid = el('div', { class: 'eg' }),
      pv = el('div', { class: 'pv' }, '😋');
    const buildEmoji = (q) => {
      egrid.textContent = '';
      for (const [g, list] of Object.entries(EMO)) {
        if (q && !g.toLowerCase().includes(q.toLowerCase())) continue;
        egrid.append(
          el('h4', {}, g),
          ...list.map((e) => el('button', { type: 'button', onclick: () => cmd('opt', { k: 'emoji', v: e }) }, e))
        );
      }
    };
    eqs.addEventListener('input', () => buildEmoji(eqs.value.trim()));
    buildEmoji('');
    C('tool:emoji', el('div', { class: 'ebig' }, pv, slider('', 'emojiSize', 16, 200)), eqs, egrid);
    sync((s) => (pv.textContent = O(s).emoji || '😋'));
    C(
      'tool:eraser',
      lab('Rub-out size'),
      slider('', 'eraser', 6, 80, '', 1, { preview: 'dot', scale: 0.3, colorKey: '__none' }),
      hint('Drag over drawings to cut them.', 'bulb'),
      btn('Clear all drawings', () => cmd('clearInk'))
    );
    const chip = el('div', { class: 'chipbox' }, 'Choose a page element to inspect its properties.');
    const styleBody = el(
      'div',
      {},
      lab('Typography'),
      el(
        'div',
        { class: 'seg' },
        btn('Regular', () => cmd('selStyle', { k: 'bold', v: false, commit: true }), ''),
        btn('Heavy', () => cmd('selStyle', { k: 'bold', v: true, commit: true }), '')
      ),
      slider('Size', 'fontSize', 8, 120, 'px', 1, { sel: 'selStyle' }),
      selSw('color'),
      lab('Fill'),
      selSw('background'),
      lab('Outline'),
      slider('Weight', 'borderWidth', 0, 20, 'px', 1, { sel: 'selStyle' }),
      slider('Rounding', 'radius', 0, 80, 'px', 1, { sel: 'selStyle' }),
      selSw('borderColor'),
      lab('Space'),
      slider('Padding', 'padding', 0, 80, 'px', 1, { sel: 'selStyle' }),
      slider('Margin', 'margin', 0, 80, 'px', 1, { sel: 'selStyle' }),
      lab('Effects'),
      slider('Opacity', 'opacity', 0, 100, '%', 1, { sel: 'selStyle' })
    );
    styleBody.append(btn('Reset element styles', () => cmd('styleReset')));
    C('tool:style', chip, styleBody);
    sync((s) => {
      styleBody.style.display = s.selection ? '' : 'none';
      chip.textContent = s.selection ? s.selection.label : 'Choose a page element to inspect its properties.';
    });
    function iconPicker(key, items, cls = '') {
      const box = el('div', { class: 'catalog ' + cls });
      for (const [value, { label, svg }] of Object.entries(items)) {
        box.append(
          el('button', {
            type: 'button',
            title: label,
            'aria-label': label,
            'data-value': value,
            html: svg,
            onclick: () => cmd('opt', { k: key, v: value }),
          })
        );
      }
      sync((s) => {
        for (const b of box.children) b.setAttribute('aria-pressed', String(b.dataset.value === O(s)[key]));
      });
      return box;
    }
    const arrowRows = Object.fromEntries(
      Object.entries(V.arrows).map(([id, name]) => [
        id,
        {
          label: name,
          svg:
            '<svg viewBox="0 0 52 30">' +
            V.arrow({
              kind: id,
              color: 'currentColor',
              thick: 2.3,
              x1: 5,
              y1: ['step', 'elbow'].includes(id) ? 24 : 15,
              x2: 47,
              y2: ['step', 'elbow'].includes(id) ? 6 : 15,
            }) +
            '</svg>',
        },
      ])
    );
    const arrowTitle = lab('Style');
    sync((s) => (arrowTitle.textContent = V.arrows[O(s).arrowKind] || 'Classic'));
    C(
      'tool:arrow',
      arrowTitle,
      iconPicker('arrowKind', arrowRows, 'arrset'),
      lab('Head size'),
      slider('', 'headSize', 50, 200, '%', 5),
      lab('Ink'),
      swatches('color'),
      lab('Stroke width'),
      slider('', 'thick', 1, 20, '', 1, { preview: 'dot' }),
      lab('Opacity'),
      slider('', 'inkOpacity', 10, 100, '%'),
      check('arrowDash', 'Dashed line')
    );
    const fmtMini = el(
      'div',
      { class: 'fmt' },
      ...[
        ['bold', '<b>B</b>'],
        ['italic', '<i>I</i>'],
        ['underline', '<u>U</u>'],
        ['strike', '<s>S</s>'],
      ].map(([k, h]) => {
        const b = el('button', {
          type: 'button',
          html: h,
          onclick: () => cmd('opt', { k: 't_' + k, v: !O(S)['t_' + k] }),
        });
        b.dataset.k = k;
        return b;
      })
    );
    sync((s) =>
      [...fmtMini.children].forEach(
        (b) => b.dataset.k && b.setAttribute('aria-pressed', String(!!O(s)['t_' + b.dataset.k]))
      )
    );
    C(
      'tool:addtext',
      fmtMini,
      lab('Ink'),
      swatches('textColor'),
      lab('Font size'),
      slider('', 'textSize', 8, 96, '', 1, { preview: 'aa' }),
      lab('Marker'),
      hilites('hilite'),
      lab('Backdrop'),
      segBtns(
        'textBg',
        [
          ['none', 'Clear'],
          ['#ffffff', 'Light'],
          ['#111111', 'Dark'],
        ],
        'pill'
      )
    );
    const searchShapes = el('input', {
      class: 'inp',
      type: 'search',
      placeholder: 'Search shapes…',
      'aria-label': 'Search shapes',
    });
    const category = el(
      'select',
      { class: 'inp', 'aria-label': 'Shape category' },
      ['All', ...new Set(V.items.map((x) => x.group))].map((g) => el('option', { value: g }, g))
    );
    const shapeGrid = el('div', { class: 'catalog' }),
      shapeName = el('b'),
      results = el('span');
    const preview = (id) =>
      '<svg viewBox="-2 -2 32 32">' + V.shape({ kind: id, stroke: 'currentColor', sw: 1.5 }, 28, 28) + '</svg>';
    function drawLibrary() {
      const query = searchShapes.value.trim().toLowerCase().split(/\s+/);
      const matches = V.items.filter(
        (x) => (category.value === 'All' || x.group === category.value) && query.every((q) => x.search.includes(q))
      );
      results.textContent = matches.length + ' shapes';
      shapeGrid.replaceChildren(
        ...matches.map((x) =>
          el('button', {
            type: 'button',
            title: x.name,
            'aria-label': x.name,
            'data-shape': x.id,
            'aria-pressed': String(x.id === O(S).shapeKind),
            html: preview(x.id),
            onclick: () => cmd('opt', { k: 'shapeKind', v: x.id }),
          })
        )
      );
      if (!matches.length)
        shapeGrid.append(
          el('span', { style: 'grid-column:1/-1' }, 'No shapes found. Try All or a shorter search.')
        );
      shapeGrid.scrollTop = 0;
    }
    searchShapes.oninput = category.onchange = drawLibrary;
    drawLibrary();
    let lastShape = null;
    sync((s) => {
      const id = O(s).shapeKind || 'rect';
      if (lastShape !== id) {
        shapeName.textContent = V.byId.get(id)?.name || 'Rectangle';
        lastShape = id;
        for (const b of shapeGrid.children) b.setAttribute('aria-pressed', String(b.dataset.shape === id));
      }
    });
    C(
      'tool:shape',
      el('div', { class: 'sfind' }, searchShapes, category),
      shapeGrid,
      el('div', { class: 'detail' }, shapeName, results),
      hint('Drag on the page to place. Hold Shift for equal sides.', 'small'),
      lab('Fill'),
      swatches('fill', { none: true }),
      lab('Border'),
      swatches('stroke', { none: true }),
      slider('', 'strokeW', 1, 20),
      lab('Corner rounding'),
      slider('', 'shapeRadius', 0, 40, 'px'),
      lab('Opacity'),
      slider('', 'inkOpacity', 10, 100, '%')
    );
    /* advanced */
    C(
      'tool:anonymize',
      hint(
        'Finds what it can recognise and blurs it. Untick a box and run again to lift that blur. Everything stays undoable (Ctrl+Z).'
      ),
      check('anonEmail', 'E-mail addresses'),
      check('anonPhone', 'Phone numbers'),
      check('anonIban', 'Bank & card numbers'),
      check('anonImg', 'Profile pictures'),
      btn('Apply privacy shield', () => cmd('anonRun'), 'btn p'),
      hint('People’s names are not detected — use Privacy blur for anything else.', 'small')
    );
    const strengthSeg = el(
      'div',
      { class: 'seg' },
      ...[
        ['Soft', 6],
        ['Balanced', 16],
        ['Deep', 28],
      ].map(([t, n]) => {
        const b = el('button', { type: 'button', onclick: () => cmd('opt', { k: 'blur', v: n }) }, t);
        b.dataset.v = String(n);
        return b;
      })
    );
    const maskRows = Object.fromEntries(
      Object.entries(V.masks).map(([id, name]) => [
        id,
        { label: name, svg: id === 'brush' ? ICON.brush : preview(id === 'arch' ? 'arc' : id) },
      ])
    );
    const brushW = el('div', {}, lab('Brush width'), slider('', 'blurWidth', 6, 140, 'px'));
    const blurStrength = el('div', {}, lab('Strength'), strengthSeg, slider('', 'blur', 2, 60, 'px'));
    const maskColor = el('div', {}, lab('Cover color'), swatches('blurColor'));
    const rounding = el('div', {}, lab('Corner rounding'), slider('', 'blurRadius', 0, 60, 'px'));
    C(
      'tool:blurElement',
      segBtns('blurMode', [
        ['blur', 'Blur'],
        ['frost', 'Frost'],
        ['solid', 'Solid'],
      ]),
      lab('Mask'),
      iconPicker('blurShape', maskRows),
      brushW,
      blurStrength,
      maskColor,
      rounding,
      hint('Drag over the area to cover. Check the exported image before sharing.', 'small')
    );
    sync((s) => {
      brushW.hidden = O(s).blurShape !== 'brush';
      rounding.hidden = O(s).blurShape !== 'rect';
      maskColor.hidden = O(s).blurMode !== 'solid';
      blurStrength.hidden = !maskColor.hidden;
    });
    sync((s) =>
      [...strengthSeg.children].forEach((b) =>
        b.setAttribute('aria-pressed', String(String(O(s).blur) === b.dataset.v))
      )
    );
    const moveInfo = hint('', 'small');
    C(
      'tool:move',
      lab('Movement type'),
      el(
        'div',
        { class: 'big2' },
        ...[
          ['free', 'free', 'Free'],
          ['flow', 'flow', 'In the page'],
        ].map(([v, ico, t]) => {
          const b = el(
            'button',
            { type: 'button', onclick: () => cmd('opt', { k: 'moveMode', v }) },
            el('span', { html: ICON[ico] }),
            t
          );
          b.dataset.v = v;
          return b;
        })
      ),
      hint(
        'Free: the block follows your mouse without touching the rest of the page. In the page: drop it between its siblings — a green marker shows where it lands.',
        'small'
      ),
      moveInfo,
      el(
        'div',
        { class: 'btns' },
        btn('Reset this element', () => cmd('mvReset'))
      ),
      hint(
        'Handles: corners scale everything (text and images), edges stretch one side. Arrows nudge · Shift = faster · Ctrl+arrows resize.',
        'small'
      )
    );
    sync((s) => {
      [...cards['tool:move'].querySelectorAll('.big2 button')].forEach((b) =>
        b.setAttribute('aria-pressed', String(O(s).moveMode === b.dataset.v))
      );
      moveInfo.textContent = s.moveSel ? 'Selected: ' + s.moveSel : 'Click a block on the page to select it.';
    });
    const dzIn = el('input', { type: 'file', accept: 'image/*', hidden: true }),
      urlIn = el('input', { class: 'inp', placeholder: 'Paste an image link', 'aria-label': 'Image link' }),
      imsg = hint('', 'small');
    const addFile = async (f) => {
      try {
        cmd('imageData', { src: await fileToData(f) });
        imsg.textContent = '';
      } catch (e) {
        imsg.textContent = e.message;
      }
    };
    dzIn.addEventListener('change', () => dzIn.files[0] && addFile(dzIn.files[0]));
    const dz = el(
      'div',
      {
        class: 'dz',
        tabindex: '0',
        role: 'button',
        'aria-label': 'Add an image: drop a file here or press Enter to browse',
        onclick: () => dzIn.click(),
        onkeydown: (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            dzIn.click();
          }
        },
        ondragover: (e) => {
          e.preventDefault();
          dz.classList.add('over');
        },
        ondragleave: () => dz.classList.remove('over'),
        ondrop: (e) => {
          e.preventDefault();
          dz.classList.remove('over');
          const f = e.dataTransfer.files[0];
          if (f) addFile(f);
        },
      },
      el('span', { html: ICON.img2 }),
      el('b', {}, 'Drag an image here'),
      el('span', {}, 'or click to browse')
    );
    C(
      'tool:image',
      lab('Add an image'),
      dz,
      dzIn,
      hint('— or —', 'small'),
      el(
        'div',
        { class: 'inline' },
        urlIn,
        btn(
          'OK',
          () => {
            cmd('imageUrl', { url: urlIn.value });
            urlIn.value = '';
          },
          'btn p'
        )
      ),
      hint('Tip: Ctrl+V pastes a copied image.', 'small'),
      lab('Corner rounding for new pictures'),
      slider('', 'imageRadius', 0, 50, '%'),
      imsg,
      hint(
        'Images already on the page are clickable: replace them. Added pictures can be cropped from their toolbar.',
        'small'
      )
    );
    C(
      'tool:notepad',
      hint(
        'The note sheet is open. Drag its header to move it, drag the corner to resize. Notes are kept per site, on this device.'
      ),
      btn('Clear notes', () => cmd('notesClear')),
      btn('Close notes', () => cmd('tool', { id: 'tool:notepad' }))
    );
    const stickyDraft = el('textarea', {
      class: 'inp',
      maxlength: '5000',
      placeholder: 'Write a note or type on the page…',
      'aria-label': 'Sticky note text',
      oninput: (e) => cmd('stickyDraft', { text: e.target.value }),
    });
    sync((s) => {
      if (root.getRootNode().activeElement !== stickyDraft && stickyDraft.value !== (s.draft || ''))
        stickyDraft.value = s.draft || '';
    });
    C(
      'tool:sticky',
      stickyDraft,
      lab('Paper color'),
      swatches('stickyColor'),
      lab('Text color'),
      swatches('stickyInk'),
      lab('Text size'),
      slider('', 'stickySize', 10, 42, 'px'),
      segBtns('stickyAlign', [
        ['left', 'Left'],
        ['center', 'Center'],
        ['right', 'Right'],
      ]),
      el('div', { class: 'inline' }, check('stickyBold', 'Bold'), check('stickyItalic', 'Italic')),
      hint('Click to place. Double-click a note in Select & move to edit its text.', 'small')
    );
    const dev = (id, text, label) =>
      C(id, hint(text), label ? btn(label, () => cmd('benchQuick', { tab: id.slice(13) }), 'btn p') : null);
    dev(
      'action:bench:inspect',
      'Click “Pick”, then any element. Edit its declarations in the Workbench window.',
      'Pick an element'
    );
    dev('action:bench:perf', 'Measures timings, Core Web Vitals, weight and best-practice checks.', 'Measure now');
    dev('action:bench:dom', 'Search by selector or text; edit attributes; hide or delete nodes.');
    dev(
      'action:bench:design',
      'Scores contrast, accessibility and structure, and extracts design tokens.',
      'Run audit'
    );
    dev('action:bench:events', 'Pick a target, choose events and start watching.');
    dev(
      'action:bench:snippets',
      'Your snippet library. Running needs Chrome 135+ with “Allow user scripts” on, or use DevTools → Morphix.'
    );
    dev('action:bench:vars', 'Search, edit and copy the page’s CSS custom properties.');
    dev(
      'action:bench:a11y',
      'Turn on tab order, headings, landmarks and alt-text badges; simulate colour-blindness.'
    );
    dev('action:bench:assets', 'Images, backgrounds, icons and fonts used by this page.');
    dev('action:bench:seo', 'Meta and social tags, JSON-LD, headings, readability and keywords.');
    dev('action:bench:storage', 'View and edit localStorage, sessionStorage and cookies.');
    dev('action:bench:swap', 'Find and replace page text. Ctrl+Z undoes it.');
    dev('action:bench:collect', 'Your saved colours and fonts — copy as CSS variables.');
    dev('action:bench:resp', 'Open real device-size frames in a new tab.', 'Open previews');
    /* actions */
    C(
      'action:exportPng',
      lab('Capture'),
      segBtns('expMode', [
        ['visible', 'Visible'],
        ['full', 'Full page'],
        ['element', 'Element'],
        ['region', 'Region'],
      ]),
      lab('Format'),
      segBtns('expFormat', [
        ['png', 'PNG'],
        ['jpeg', 'JPG'],
        ['webp', 'WebP'],
      ]),
      lab('Quality (JPG / WebP)'),
      slider('', 'expQ', 40, 100, '%'),
      lab('Size'),
      segBtns('expScale', [
        [1, '100%'],
        [0.5, '50%'],
        [0.25, '25%'],
      ]),
      check('expFrame', 'Browser frame mock-up'),
      hint(
        'Includes your edits. The panel is hidden for the shot. Full page scrolls the page for you — keep the tab open.',
        'small'
      ),
      btn('Save image', () => cmd('captureRun', { mode: O(S).expMode || 'visible' }), 'btn p')
    );
    C(
      'action:exportPdf',
      lab('Orientation'),
      segBtns('pdfOrient', [
        ['auto', 'Auto'],
        ['portrait', 'Portrait'],
        ['landscape', 'Landscape'],
      ]),
      hint('Opens the print dialog; choose “Save as PDF”. Your edits are included, the panel is not.', 'small'),
      btn('Open print dialog', () => cmd('printRun'), 'btn p')
    );
    let armed = false;
    const resetBtn = btn(
      'Clear everything',
      () => {
        if (!armed) {
          armed = true;
          resetBtn.textContent = 'Click again to confirm';
          setTimeout(() => {
            armed = false;
            resetBtn.textContent = 'Clear everything';
          }, 4000);
          return;
        }
        armed = false;
        resetBtn.textContent = 'Clear everything';
        cmd('resetRun');
      },
      'btn danger'
    );
    C('action:reset', hint('Reset tracked page edits and objects. Undo restores them together.'), resetBtn);
    const histList = el('div', { class: 'list' });
    C('action:history', histList);
    sync((s) => {
      histList.textContent = '';
      const H = s.history || [];
      if (!H.length) histList.append(el('p', { class: 'empty' }, 'No changes yet.'));
      H.forEach((h, i) =>
        histList.append(
          el(
            'div',
            {
              class: 'hist' + (h.undone ? ' undone' : '') + (i === s.historyIndex - 1 ? ' cur' : ''),
              onclick: () => cmd('historyJump', { i: i + 1 }),
            },
            el('b', { style: 'color:var(--mut);width:20px' }, String(i + 1)),
            h.label
          )
        )
      );
    });
    /* library */
    const kitName = nameInput('Kit name', 'Kit name'),
      kitsList = el('div', { class: 'list' });
    C(
      'action:kits',
      hint(
        'A kit holds every tool’s settings at once — colours, widths, fonts, blur. One click puts them all back, on any page.'
      ),
      kitsList,
      el('div', { class: 'div' }),
      el(
        'div',
        { class: 'inline' },
        kitName,
        btn(
          'Save',
          () => {
            cmd('kitSave', { name: kitName.value.trim() || 'My kit' });
            kitName.value = '';
          },
          'btn p'
        )
      ),
      hint('Save a backup on exit to keep these defaults.', 'small')
    );
    sync((s) => {
      kitsList.textContent = '';
      const k = s.kits || [];
      if (!k.length) kitsList.append(el('p', { class: 'empty' }, 'No kit yet.'));
      k.forEach((x) =>
        kitsList.append(
          el(
            'div',
            { class: 'layer' },
            el('span', {}, x.name),
            el(
              'button',
              {
                type: 'button',
                title: 'Apply',
                'aria-label': 'Apply ' + x.name,
                onclick: () => cmd('kitApply', { name: x.name }),
              },
              '▶'
            ),
            el(
              'button',
              {
                type: 'button',
                title: 'Delete',
                'aria-label': 'Delete ' + x.name,
                onclick: () => cmd('kitDelete', { name: x.name }),
              },
              '✕'
            )
          )
        )
      );
    });
    const rulesBox = el('div', { class: 'list' });
    C(
      'action:rules',
      hint('Saves this page’s hide and style edits and replays them on every visit.'),
      segBtns('ruleScope', [
        ['page', 'This page'],
        ['site', 'Whole site'],
      ]),
      el('div', { style: 'height:8px' }),
      btn('Apply on every visit', () => cmd('ruleSave', { scope: O(S).ruleScope || 'page' }), 'btn p'),
      lab('Rules on this site'),
      rulesBox,
      hint('Automatic replay needs site access: Dashboard → Security.', 'small')
    );
    sync((s) => {
      rulesBox.textContent = '';
      const r = s.rules || [];
      if (!r.length) rulesBox.append(el('p', { class: 'empty' }, 'No rule here yet.'));
      r.forEach((x, i) =>
        rulesBox.append(
          el(
            'div',
            { class: 'layer' },
            el('span', {}, `${x.scope === 'site' ? 'Whole site' : 'This page'} · ${x.count} edit(s)`),
            el(
              'button',
              {
                type: 'button',
                title: 'Delete',
                'aria-label': 'Delete rule',
                onclick: () => cmd('ruleDelete', { i }),
              },
              '✕'
            )
          )
        )
      );
    });
    const sessCount = el('p', { class: 'hint', style: 'margin:0 0 8px' }, ''),
      fileName = nameInput('File name', 'File name');
    C(
      'action:saveSession',
      el('b', {}, 'Export session'),
      sessCount,
      check('sessObjs', 'Added objects (drawings, text, shapes…)'),
      check('sessEdits', 'Edits to the page itself'),
      lab('File name'),
      el('div', { class: 'inline' }, fileName, el('span', { class: 'sfx' }, '.morphix')),
      el(
        'div',
        { class: 'btns' },
        btn('Save in extension', () => cmd('sessSave', { name: fileName.value, mode: 'ext' }), 'btn p'),
        btn('Download file', () => cmd('sessSave', { name: fileName.value, mode: 'file' })),
        btn('Cancel', () => cmd('action', { id: 'action:saveSession' }))
      )
    );
    sync((s) => {
      const n = s.sessCount || 0;
      sessCount.textContent = n
        ? `${n} change${n > 1 ? 's' : ''} will be saved.`
        : 'Nothing to save yet — make an edit first.';
    });
    const sessList = el('div', { class: 'list' }),
      loadFile = el('input', { type: 'file', accept: '.morphix,application/json', hidden: true });
    loadFile.addEventListener('change', async () => {
      const f = loadFile.files[0];
      if (!f || f.size > 5e6) return;
      cmd('sessionText', { text: await f.text(), mode: O(S).loadMode });
      loadFile.value = '';
    });
    C(
      'action:loadSession',
      lab('When loading'),
      segBtns('loadMode', [
        ['merge', 'Merge in'],
        ['replace', 'Replace page edits'],
      ]),
      lab('Saved in this extension'),
      sessList,
      el('div', { class: 'div' }),
      btn('Open a .morphix file…', () => loadFile.click(), 'btn p'),
      loadFile,
      hint('A session saved for another site must be opened on that site.', 'small')
    );
    sync((s) => {
      sessList.textContent = '';
      const l = s.sessions || [];
      if (!l.length) sessList.append(el('p', { class: 'empty' }, 'No session saved for this site yet.'));
      l.forEach((x) =>
        sessList.append(
          el(
            'div',
            { class: 'layer' },
            el('span', { title: x.time }, `${x.name} · ${x.count}`),
            el(
              'button',
              {
                type: 'button',
                title: 'Load',
                'aria-label': 'Load ' + x.name,
                onclick: () => cmd('sessAct', { a: 'load', id: x.id }),
              },
              '▶'
            ),
            el(
              'button',
              {
                type: 'button',
                title: 'Delete',
                'aria-label': 'Delete ' + x.name,
                onclick: () => cmd('sessAct', { a: 'delete', id: x.id }),
              },
              '✕'
            )
          )
        )
      );
    });
    const shortcutsCard = el(
      'div',
      { class: 'card', hidden: true },
      el(
        'div',
        { class: 'fm', style: 'margin-top:0' },
        el('b', {}, 'Keyboard shortcuts'),
        el('button', {
          type: 'button',
          class: 'ib',
          'aria-label': 'Close shortcut sheet',
          html: ICON.close,
          onclick: () => cmd('action', { id: 'action:shortcuts' }),
        })
      )
    );
    SHORTCUT_GROUPS.forEach(([g, list]) => {
      shortcutsCard.append(el('div', { class: 'kgroup' }, g));
      list.forEach(([k, n]) =>
        shortcutsCard.append(el('div', { class: 'krow' }, el('kbd', {}, k), el('span', {}, n)))
      );
    });
    cards['action:shortcuts'] = shortcutsCard;

    /* ---- lab cards ---- */
    const note = hint('', 'small'),
      lastC = el('div', {}),
      savedC = hint('', 'small');
    C(
      'tool:eyedrop',
      lab('Pick'),
      el(
        'div',
        { class: 'btns' },
        btn(
          'From screen',
          async () => {
            if (!window.EyeDropper) {
              note.textContent = 'This browser has no eyedropper — use “From element”.';
              return;
            }
            try {
              const r = await new EyeDropper().open();
              cmd('colorAdd', { hex: r.sRGBHex });
              note.textContent = '';
            } catch (e) {
              /* cancelled */
            }
          },
          'btn p'
        ),
        btn('From element', () => cmd('colorElement'))
      ),
      note,
      lastC,
      savedC,
      btn('Open Collections', () => cmd('action', { id: 'action:bench:collect' }))
    );
    const copyTxt = (t) => {
      try {
        navigator.clipboard.writeText(t);
      } catch (e) {}
    };
    sync((s) => {
      lastC.textContent = '';
      const c = s.lastColor;
      if (c) {
        lastC.append(
          lab('Last colour'),
          el(
            'div',
            { class: 'cswatch' },
            el('i', { style: 'background:' + c.hex }),
            el(
              'div',
              { class: 'btns', style: 'margin:0;flex:1' },
              ...[c.hex, c.rgb, c.hsl].map((v) => btn(v, () => copyTxt(v)))
            )
          ),
          hint(`Contrast: ${c.onWhite}:1 on white · ${c.onBlack}:1 on black. Click a value to copy.`, 'small')
        );
      }
      savedC.textContent = s.collect ? `${s.collect.colors} colour(s) saved.` : '';
    });
    const lastF = el('div', {}),
      fontL = el('div', { class: 'list' });
    C(
      'tool:fonts',
      hint('Hover any text on the page; click to save its font to Collections.', 'bulb'),
      lastF,
      btn('List fonts on this page', () => cmd('fontsOnPage')),
      fontL
    );
    sync((s) => {
      lastF.textContent = '';
      if (s.lastFont)
        lastF.append(
          lab('Last saved'),
          el('div', { class: 'chipbox' }, `${s.lastFont.family} · ${s.lastFont.size} · ${s.lastFont.weight}`),
          hint('Stack: ' + s.lastFont.stack, 'small')
        );
      fontL.textContent = '';
      (s.fontList || []).forEach((f) =>
        fontL.append(
          el(
            'div',
            { class: 'layer' },
            el('span', { style: `font-family:${JSON.stringify(f.family)},sans-serif` }, f.family),
            el('b', { style: 'width:auto' }, '×' + f.n)
          )
        )
      );
    });
    C(
      'tool:measure',
      hint(
        'Hover an element to read its size. Click it to mark it, then hover another element to see the gaps between them (red lines).',
        'bulb'
      ),
      hint('Click the marked element again to clear it. Esc leaves the tool.', 'small')
    );
    const lt = (key, text) => {
      const b = el(
        'button',
        {
          type: 'button',
          class: 'chk',
          role: 'checkbox',
          onclick: () => cmd('labSet', { k: key, v: !(S.lab || {})[key] }),
        },
        el('i', {}, '✓'),
        text
      );
      sync((s) => b.setAttribute('aria-checked', String(!!(s.lab || {})[key])));
      return b;
    };
    const vis = el(
      'div',
      { class: 'seg', style: 'flex-wrap:wrap' },
      ...[
        ['none', 'Normal'],
        ['protanopia', 'Protan'],
        ['deuteranopia', 'Deutan'],
        ['tritanopia', 'Tritan'],
        ['achromatopsia', 'No colour'],
        ['blur', 'Low vision'],
      ].map(([v, t]) => {
        const b = el(
          'button',
          { type: 'button', style: 'flex:1 1 30%', onclick: () => cmd('labSet', { k: 'vision', v }) },
          t
        );
        b.dataset.v = v;
        return b;
      })
    );
    const colsRow = el(
      'div',
      {},
      slider('Columns', 'cols', 2, 16, '', 1, { read: (s) => (s.lab || {}).cols }),
      slider('Gutter', 'gutter', 0, 48, 'px', 1, { read: (s) => (s.lab || {}).gutter })
    );
    colsRow.querySelectorAll('input[type=range]').forEach((inp, i) => {
      inp.onchange = () => cmd('labSet', { k: i ? 'gutter' : 'cols', v: +inp.value });
    });
    C(
      'action:pagelab',
      lt('freeze', 'Freeze motion (animations & transitions)'),
      lt('outline', 'Outline every element'),
      lt('gray', 'Grayscale'),
      lt('clean', 'Clean view (hide fixed & sticky bars)'),
      lt('grid', 'Column grid overlay'),
      colsRow,
      lab('Vision simulation'),
      vis,
      btn('Reset page lab', () => cmd('labReset')),
      hint('Page lab changes are visual only; reload the page to clear them.', 'small')
    );
    sync((s) => {
      [...vis.children].forEach((b) =>
        b.setAttribute('aria-pressed', String((s.lab || {}).vision === b.dataset.v))
      );
      colsRow.style.display = (s.lab || {}).grid ? '' : 'none';
    });
    /* ---- structure ---- */
    for (const id of ['tool:eyedrop', 'tool:measure', 'tool:fonts'])
      cards[id].append(btn('Clear results', () => cmd('clearReading')));
    for (const id of ['action:kits', 'action:rules', 'action:saveSession', 'action:loadSession']) {
      const back = btn('Undo library change', () => cmd('undoLibrary'));
      cards[id].append(back);
      sync((s) => {
        back.hidden = !s.libraryUndo;
        back.textContent = 'Undo · ' + (s.libraryUndo || '');
      });
    }
    const tip = el('div', { class: 'tip', hidden: true }),
      status = el('div', { class: 'st', role: 'status', 'aria-live': 'polite' }),
      rows = {},
      bodies = {},
      counts = {};
    function showTip(r, ev) {
      tip.replaceChildren(el('b', {}, `${r[2]}${r[3] ? ` (${r[3]})` : ''}`), el('span', {}, r[4]));
      tip.hidden = false;
      const rect = ev.currentTarget.getBoundingClientRect(),
        panel = root.getBoundingClientRect();
      if (opts.tip === 'left' && panel.left > 270) {
        tip.style.width = '250px';
        tip.style.left = panel.left - 262 + 'px';
        tip.style.top = Math.max(8, rect.top - 6) + 'px';
      } else {
        tip.style.left = Math.max(6, panel.left + 6) + 'px';
        tip.style.width = Math.min(250, panel.width - 12) + 'px';
        tip.style.top = Math.min(innerHeight - 110, rect.bottom + 4) + 'px';
      }
    }
    const secs = SECTIONS.map(([id, title, list]) => {
      const body = el('div', { class: 'sb' });
      bodies[id] = body;
      for (const r of list) {
        const cnt =
          r[0] === 'action:undo' || r[0] === 'action:redo' ? el('span', { class: 'cnt', hidden: true }) : null;
        counts[r[0]] = cnt;
        const b = el(
          'button',
          {
            type: 'button',
            class: 'row',
            'aria-label': r[2],
            'aria-pressed': 'false',
            'data-id': r[0],
            onclick: () => cmd(r[0].startsWith('tool:') ? 'tool' : 'action', { id: r[0] }),
            onmouseenter: (e) => showTip(r, e),
            onmouseleave: () => (tip.hidden = true),
            onfocus: (e) => showTip(r, e),
            onblur: () => (tip.hidden = true),
          },
          el('span', { class: 'ic', html: ICON[r[1]] }),
          el('span', { class: 'lb' }, r[2]),
          cnt,
          r[3] ? el('kbd', {}, r[3]) : null
        );
        rows[r[0]] = b;
        body.append(b);
        if (cards[r[0]]) body.append(cards[r[0]]);
      }
      const head = el(
        'button',
        {
          type: 'button',
          class: 'sh',
          'aria-expanded': 'true',
          'data-section': id,
          onclick: () => cmd('section', { id }),
        },
        el('span', { html: ICON.chev }),
        title
      );
      const sec = el('div', { class: 'sec' }, head, body);
      groupHeads.set(id, head);
      return sec;
    });
    function applyOrder(order) {
      if (!order) return;
      for (const [id, , list] of SECTIONS) {
        const ids = order[id];
        if (!Array.isArray(ids)) continue;
        const base = list.map((r) => r[0]);
        const seq = [...ids.filter((x) => base.includes(x)), ...base.filter((x) => !ids.includes(x))];
        seq.forEach((x) => {
          bodies[id].append(rows[x]);
          if (cards[x]) bodies[id].append(cards[x]);
        });
      }
    }
    const themeBtn = el('button', {
      type: 'button',
      class: 'ib',
      title: 'Switch light / dark',
      onclick: () => cmd('theme'),
    });
    const menu = el(
      'div',
      { class: 'menu', hidden: true, role: 'menu' },
      el('button', {
        type: 'button',
        role: 'menuitem',
        onclick: () => {
          cmd('palette');
          menu.hidden = true;
        },
        html: `${ICON.search}<span>Command palette (Ctrl+K)</span>`,
      }),
      opts.dockSide
        ? el('button', {
            type: 'button',
            role: 'menuitem',
            onclick: () => {
              cmd('dockSide');
              menu.hidden = true;
            },
            html: `${ICON.panel}<span>Move panel to other side</span>`,
          })
        : null,
      el('button', {
        type: 'button',
        role: 'menuitem',
        onclick: () => {
          cmd('action', { id: 'action:shortcuts' });
          menu.hidden = true;
        },
        html: `${ICON.keys}<span>Shortcut sheet</span>`,
      }),
      opts.canMinimize
        ? el('button', {
            type: 'button',
            role: 'menuitem',
            onclick: () => {
              cmd('minimize');
              menu.hidden = true;
            },
            html: `${ICON.close}<span>Hide panel</span>`,
          })
        : null
    );
    const logoImg = el('img', { src: opts.logo || LOGO, alt: 'Morphix logo', width: '38', height: '38' });
    const header = el(
      'div',
      { class: 'hd' },
      el(
        'div',
        { class: 'brand' },
        logoImg,
        el('div', { class: 'bn' }, el('b', {}, 'Morphix Studio'), el('small', {}, 'Visual web editor'))
      ),
      themeBtn,
      el('button', {
        type: 'button',
        class: 'ib',
        'aria-label': 'More',
        'aria-haspopup': 'menu',
        title: 'More',
        html: ICON.more,
        onclick: () => (menu.hidden = !menu.hidden),
      })
    );
    const siteAv = el('div', { class: 'av' }, 'M'),
      siteName = el('b', {}, 'This page'),
      siteSub = el('small', {}, ''),
      siteCard = el('div', { class: 'site' }, siteAv, el('div', {}, siteName, siteSub));
    const shortRow = el(
      'button',
      {
        type: 'button',
        class: 'row',
        'aria-pressed': 'false',
        'data-id': 'action:shortcuts',
        onclick: () => cmd('action', { id: 'action:shortcuts' }),
        onmouseenter: (e) =>
          showTip(
            [
              '',
              '',
              'Shortcut sheet',
              '?',
              'The full list of keys for tools, selection and editing — also opens with the ? key.',
            ],
            e
          ),
        onmouseleave: () => (tip.hidden = true),
      },
      el('span', { class: 'ic', html: ICON.keys }),
      el('span', { class: 'lb' }, 'Shortcut sheet'),
      el('kbd', {}, '?')
    );
    rows['action:shortcuts'] = shortRow;
    const closeRow = el(
      'button',
      { type: 'button', class: 'row', 'data-id': 'close', onclick: () => cmd('close') },
      el('span', { class: 'ic', html: ICON.close }),
      el('span', { class: 'lb' }, 'Close Studio')
    );
    const tail = el('div', {}, shortRow, shortcutsCard, closeRow);
    const promoT = el('b', {}, ''),
      promoP = el('p', {}, ''),
      promoB = el('button', { type: 'button' }, ''),
      promo = el('div', { class: 'promo' }, el('span', { html: ICON.design }), promoT, promoP, promoB);
    let promoAct = null;
    promoB.addEventListener('click', () => promoAct && promoAct());
    const foot = el(
      'div',
      { class: 'foot' },
      el('span', {}, 'Local workspace · v0.1.0'),
      el('a', { onclick: () => cmd('quickstart') }, 'Quick start')
    );
    const rstBox = el(
      'div',
      { class: 'rst', hidden: true },
      el('p', {}, 'Restore your previous edits on this page?'),
      el(
        'div',
        { class: 'seg' },
        el('button', { type: 'button', onclick: () => cmd('restoreAuto'), 'aria-pressed': 'true' }, 'Restore'),
        el('button', { type: 'button', onclick: () => cmd('discardAuto') }, 'Discard')
      )
    );
    sync((s) => {
      rstBox.hidden = !s.restore;
    });
    const stop = () => cmd('stop');
    const main = el(
      'div',
      { class: 'scroll' },
      rstBox,
      siteCard,
      ...secs,
      el('div', { class: 'div' }),
      el('div', { class: 'sb' }, tail),
      promo,
      status,
      foot
    );
    const icon = (label, html, click, cls = 'glyph') =>
      el('button', { type: 'button', title: label, 'aria-label': label, class: cls, html, onclick: click });
    const modes = el('div', { class: 'mx-modes', role: 'group', 'aria-label': 'Editor layout' });
    for (const [id, name, svg, tip] of [
      ['compact', 'Compact', ICON.vcompact, 'Compact tool grid'],
      ['list', 'List', ICON.vlist, 'Tool list with shortcuts'],
      ['grid', 'Grid', ICON.vgrid, 'Grid with labels'],
      [
        'float',
        'Float',
        I(
          '<rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 12h.1M10 12h.1M14 12h.1M18 12h.1" stroke-width="2.6"/>'
        ),
        'Float toolbar · Drag it anywhere on the page',
      ],
    ]) {
      const b = icon(
        id === 'float' ? 'Float toolbar' : name + ' layout',
        svg + '<span>' + name + '</span>',
        () => {
          menu.hidden = true;
          tray = null;
          find.value = '';
          if (id === 'float') cmd('float');
          else if (S.view !== id) cmd('view', { view: id });
          else apply(S);
        },
        'mode'
      );
      b.dataset.mode = id;
      b.title = tip;
      modes.append(b);
    }
    const action = (id) => () => cmd('action', { id: 'action:' + id });
    const undoBtn = icon('Undo', ICON.undo, action('undo')),
      redoBtn = icon('Redo', ICON.redo, action('redo'));
    const quick = el(
      'div',
      { class: 'mx-tools' },
      undoBtn,
      redoBtn,
      icon('Reset page', ICON.trash, action('reset')),
      icon('Dashboard', ICON.vgrid, () => cmd('dashboard')),
      btn('Stop editing', stop, 'mx-stop')
    );
    menu.append(
      btn(
        'Dashboard',
        () => {
          menu.hidden = true;
          cmd('dashboard');
        },
        ''
      )
    );
    for (const [id, card] of Object.entries(cards)) {
      const name = ALL.find((r) => r[0] === id)?.[2] || 'Shortcut sheet';
      const reset = W.group[id.split(':').pop()]
        ? btn(
            'Reset',
            () => {
              if (id === 'tool:shape') {
                category.value = 'All';
                searchShapes.value = '';
                drawLibrary();
              }
              if (id === 'tool:sticky') stickyDraft.value = '';
              if (id === 'tool:emoji') {
                eqs.value = '';
                buildEmoji('');
              }
              cmd('resetOptions', { id });
            },
            'defaults'
          )
        : null;
      const done = icon(
        'Close options',
        ICON.close,
        () => {
          if (S.view === 'compact' && opts.dockSide && S.floating) {
            folded = id;
            apply(S);
            return;
          }
          if (id === 'tool:notepad') cmd('tool', { id });
          else if (id.startsWith('action:bench:')) cmd('closeBench');
          else cmd('esc');
        },
        'ib'
      );
      if (opts.dockSide)
        sync((s) => {
          const fold = s.view === 'compact' && s.floating;
          done.title = fold ? 'Fold options and keep tool active' : 'Close options';
          if (done.dataset.fold !== String(fold)) {
            done.dataset.fold = String(fold);
            done.innerHTML = fold ? ICON.chev : ICON.close;
          }
        });
      card.prepend(el('div', { class: 'mx-head' }, el('b', {}, name), reset, done));
    }

    const noconn = el(
      'div',
      { class: 'noconn', hidden: true },
      el('b', {}, 'Connect to this page'),
      el(
        'p',
        {},
        'Morphix works only on a page you choose. Open Morphix from the toolbar popup, or grant access to this site.'
      ),
      el('button', { type: 'button', class: 'btn', onclick: () => cmd('connect') }, 'Connect to this page')
    );
    const shell = el('div', { class: 'shell' }, header, menu, quick, noconn, main);
    root.classList.add('native');
    const strip = el('div', { class: 'strip', role: 'toolbar', 'aria-label': 'Morphix Studio' });
    const drawer = el('div', { class: 'drawer', hidden: true }),
      slot = el('div'),
      info = el('div', { class: 'st', role: 'status' });
    drawer.append(slot, info);
    root.append(shell, strip, drawer, tip);
    let folded = null,
      tray = null,
      lastCard = null,
      stripKey = null;
    const toolsById = new Map(ALL.map((r) => [r[0], r]));
    const grip = el('button', {
      class: 'grip',
      type: 'button',
      'aria-label': 'Move toolbar',
      title: 'Drag to move · Move left for a wider row',
      html: I('<path d="M8 5h.1M16 5h.1M8 12h.1M16 12h.1M8 19h.1M16 19h.1" stroke-width="3"/>'),
    });
    function fitDrawer() {
      if (!opts.dockSide || !S.floating || S.view !== 'compact' || drawer.hidden) return;
      const r = root.getBoundingClientRect();
      const bottom = r.top > innerHeight - r.bottom;
      drawer.style.top = bottom ? 'auto' : 'calc(100% + 7px)';
      drawer.style.bottom = bottom ? 'calc(100% + 7px)' : 'auto';
      const room = (bottom ? r.top : innerHeight - r.bottom) - 18;
      if (room < 110) {
        drawer.style.bottom = 'auto';
        drawer.style.top = innerHeight - r.top - Math.min(230, innerHeight - 24) - 10 + 'px';
        drawer.style.maxHeight = Math.min(230, innerHeight - 24) + 'px';
      } else drawer.style.maxHeight = Math.min(room, 620) + 'px';
      const b = strip.querySelector('[aria-pressed=true]')?.getBoundingClientRect();
      drawer.style.left =
        Math.max(7 - r.left, Math.min(innerWidth - r.left - drawer.offsetWidth - 7, b ? b.x - r.left - 20 : 0)) +
        'px';
    }
    // Position is per page. Auto width tracks the space to the right of the grip.
    // A user-set width acts as a ceiling and survives narrow windows.
    let pose = null;
    const bounded = (n, limit) => Math.min(Math.max(10, n), Math.max(10, limit));
    const floatTile = () => pose?.tile || Math.max(26, Math.min(46, (S.tileSize || 36) - 8));
    function placeFloat() {
      if (!root.classList.contains('floating')) return;
      if (!pose) pose = { x: S.dockSide === 'left' ? 16 : Math.max(10, innerWidth - 412), y: 72, width: 0 };
      const x = bounded(pose.x, innerWidth - 230);
      const available = Math.max(1, innerWidth - 10 - x);
      const tile = floatTile();
      root.style.setProperty('--float-tile', tile + 'px');
      root.style.setProperty('--float-icon', Math.round(tile * 0.55) + 'px');
      Object.assign(root.style, {
        left: x + 'px',
        maxWidth: Math.min(pose.width || available, available) + 'px',
      });
      root.style.top = bounded(pose.y, innerHeight - root.offsetHeight - 10) + 'px';
      fitDrawer();
    }
    const resizeFloat = icon(
      'Resize floating toolbar',
      I('<path d="M5 19 19 5M12 19l7-7"/>'),
      () => {},
      'mx-resize float-corner'
    );
    resizeFloat.title = 'Drag sideways to wrap tools or vertically to scale icons · Double-click to reset';
    const resetFloat = () => {
      pose.width = pose.tile = 0;
      placeFloat();
    };
    resizeFloat.ondblclick = resetFloat;
    function shiftFloat(dx, dy, resize, r, tile = floatTile()) {
      if (resize) {
        if (dx) {
          pose.width = Math.max(220, Math.min(innerWidth - 20, r.width + dx));
          pose.x = bounded(r.x, innerWidth - pose.width - 10);
        }
        pose.tile = Math.min(46, Math.max(26, Math.round(tile + dy / 4)));
      } else {
        pose.x = bounded(r.x + dx, innerWidth - 230);
        pose.y = bounded(r.y + dy, innerHeight - 40);
      }
      placeFloat();
    }
    for (const handle of [grip, resizeFloat]) {
      handle.onpointerdown = (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        const r = root.getBoundingClientRect(),
          startTile = floatTile(),
          before = { ...pose };
        handle.setPointerCapture(e.pointerId);
        e.preventDefault();
        handle.onpointermove = (v) => {
          if (v.pointerId === e.pointerId)
            shiftFloat(v.clientX - e.clientX, v.clientY - e.clientY, handle === resizeFloat, r, startTile);
        };
        handle.onpointercancel = () => {
          pose = before;
          placeFloat();
        };
        handle.onlostpointercapture = () => {
          handle.onpointermove = handle.onpointercancel = null;
        };
      };
      handle.onkeydown = (e) => {
        if (handle === resizeFloat && ['Enter', 'Home', ' '].includes(e.key)) {
          e.preventDefault();
          resetFloat();
          return;
        }
        if (!e.key.startsWith('Arrow')) return;
        e.preventDefault();
        e.stopPropagation();
        const step = e.shiftKey ? 40 : 12;
        shiftFloat(
          { ArrowLeft: -step, ArrowRight: step }[e.key] || 0,
          { ArrowUp: -step, ArrowDown: step }[e.key] || 0,
          handle === resizeFloat,
          root.getBoundingClientRect()
        );
      };
    }
    window.addEventListener('resize', placeFloat);
    const toggleTray = (name) => {
      find.value = '';
      tray = tray === name ? null : name;
      apply(S);
    };
    const trayMenu = el('div', { class: 'traymenu' });
    const entry = (label, ic, fn) =>
      trayMenu.append(
        icon(
          label,
          ic + '<span>' + label + '</span>',
          () => {
            tray = null;
            fn();
          },
          ''
        )
      );
    entry('Dashboard', ICON.vgrid, () => {
      apply(S);
      cmd('dashboard');
    });
    entry('Switch theme', ICON.sun, () => cmd('theme'));
    entry('Change layout', ICON.panel, () => cmd('view'));
    entry('Find a command', ICON.search, () => {
      apply(S);
      cmd('palette');
    });
    entry('Style kits', ICON.kit, action('kits'));
    entry('Auto-replay rules', ICON.replay, action('rules'));
    entry('Quick start', ICON.keys, () => {
      apply(S);
      cmd('quickstart');
    });
    if (opts.canMinimize)
      entry('Hide panel', ICON.panel, () => {
        apply(S);
        cmd('minimize');
      });
    entry('Stop editing', I('<rect x="6" y="6" width="12" height="12" rx="2"/>'), stop);
    const labMenu = el('div', { class: 'traymenu' });
    const links = el('div', { class: 'mx-empty' });
    const compactButtons = new Map();

    function toolButton(id) {
      const [, key, name, shortcut] = toolsById.get(id);
      const display = id === 'action:exportPng' ? 'PNG' : id === 'action:exportPdf' ? 'PDF' : ICON[key];
      const b = icon(name, display, () => {
        find.value = '';
        tray = null;
        if (folded === id) {
          folded = null;
          apply(S);
          return;
        }
        cmd(id.startsWith('tool:') ? 'tool' : 'action', { id });
      });
      b.dataset.cmd = id;
      b.title = name + (shortcut ? ' · ' + shortcut : '');
      compactButtons.set(id, b);
      return b;
    }
    const menuIcon = icon('Studio menu', ICON.more, () => toggleTray('menu'));
    const labs = icon('Lab and Workbench', ICON.flask, () => toggleTray('lab'));
    const help = icon('Shortcut sheet', '?', () => {
      tray = null;
      action('shortcuts')();
    });
    const stopIcon = icon(
      'Stop editing',
      I('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>'),
      stop
    );

    const closePanel = icon('Close Studio', ICON.close, () => cmd('close'));
    const hostLabel = el('span', { class: 'mx-origin' });
    const find = el('input', {
      type: 'search',
      class: 'mx-find',
      placeholder: 'Find a tool',
      'aria-label': 'Find a tool',
    });
    const toolResults = el('div', { class: 'traymenu mx-found' });
    const compactHeader = el(
      'div',
      { class: 'mx-top' },
      el('img', { src: opts.logo || LOGO, alt: '', width: 26, height: 26 }),
      el('b', {}, 'Morphix Studio'),

      icon('Dashboard', ICON.vgrid, () => cmd('dashboard')),
      menuIcon
    );
    const originRow = el(
      'div',
      { class: 'mx-loc' },
      hostLabel,
      el('label', { class: 'mx-search' }, el('span', { html: ICON.search }), find)
    );
    const palette = el('div', { class: 'mx-palette' });
    const pad = el('div', { class: 'mx-pad' });
    const nameTag = el('span', { class: 'mx-name' }, 'Tools');
    const sizeReadout = el('span', { class: 'mx-size' });
    const corner = icon(
      'Resize compact tools',
      I('<path d="M5 19 19 5M12 19l7-7M18 19l1-1"/>'),
      () => {},
      'mx-resize'
    );
    corner.title = 'Drag sideways to wrap tools or vertically to change icon size. Double-click to reset.';
    corner.setAttribute('aria-description', 'Use arrow keys to resize. Enter resets the grid.');
    const resetSize = icon(
      'Reset compact size',
      I('<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>'),
      () => saveScale(0, 36),
      'mx-reset'
    );
    const footer = el(
      'div',
      { class: 'mx-bottom' },
      help,
      icon('Switch theme', ICON.sun, () => cmd('theme')),
      el(
        'button',
        { type: 'button', class: 'mx-stop', 'aria-label': 'Stop editing', onclick: stop },
        'Stop editing'
      ),
      closePanel
    );
    const hiddenGroups = el('div', { class: 'mx-hidden-groups', hidden: true });
    for (const [key, title] of SECTIONS) {
      const reveal = el(
        'button',
        {
          type: 'button',
          'data-reveal': key,
          'aria-label': 'Expand ' + title,
          onclick: () => cmd('section', { id: key }),
        },
        '+ ' + title
      );
      hiddenGroups.append(reveal);
    }
    pad.append(hiddenGroups, palette, el('div', { class: 'mx-padFoot' }, nameTag, sizeReadout, resetSize, corner));
    const defaultTag = () => {
      nameTag.textContent = toolsById.get(S.tool)?.[2] || 'Tools';
    };
    palette.addEventListener('pointerover', (e) => {
      const b = e.target.closest('button');
      if (b) nameTag.textContent = b.title;
    });
    palette.addEventListener('pointerleave', defaultTag);
    let drag = null;
    function paintScale(width, tile) {
      pad.style.width = width ? width + 'px' : '100%';
      palette.style.setProperty('--tile-size', tile + 'px');
      palette.style.setProperty('--glyph-size', Math.round(tile * 0.51) + 'px');
      sizeReadout.textContent = tile + ' px';
    }
    function saveScale(paletteWidth, tileSize) {
      const v = W.preferences({ paletteWidth, tileSize });
      paintScale(v.paletteWidth, v.tileSize);
      cmd('paletteSize', { paletteWidth: v.paletteWidth, tileSize: v.tileSize });
    }
    function bounds(width, tileSize) {
      const max = pad.parentNode.clientWidth || 1200;
      return {
        width: Math.min(max, Math.max(Math.min(158, max), Math.round(width))),
        tile: Math.max(28, Math.min(54, Math.round(tileSize))),
      };
    }
    corner.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || drag) return;
      e.preventDefault();
      const tile = S.tileSize || 36;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        w: pad.offsetWidth,
        start: tile,
        width: S.paletteWidth || 0,
        tile,
      };
      corner.setPointerCapture(e.pointerId);
      pad.classList.add('sizing');
    });
    corner.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      const next = bounds(drag.w + dx, drag.start + (e.clientY - drag.y) / 4);
      drag.width =
        Math.abs(dx) < 3 ? S.paletteWidth || 0 : next.width >= pad.parentNode.clientWidth ? 0 : next.width;
      drag.tile = next.tile;
      paintScale(drag.width, drag.tile);
    });
    function finishDrag(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const { width, tile } = drag;
      drag = null;
      pad.classList.remove('sizing');
      if (e.type === 'pointercancel') paintScale(S.paletteWidth, S.tileSize || 36);
      else saveScale(width, tile);
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      corner.addEventListener(event, finishDrag);
    corner.ondblclick = () => saveScale(0, 36);
    corner.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'Home', ' '].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.key.startsWith('Arrow')) return saveScale(0, 36);
      const dx = { ArrowLeft: -16, ArrowRight: 16 }[e.key] || 0;
      const dy = { ArrowUp: -2, ArrowDown: 2 }[e.key] || 0;
      const { width, tile } = bounds(pad.offsetWidth + dx, (S.tileSize || 36) + dy);
      saveScale(dx ? (width >= pad.parentNode.clientWidth ? 0 : width) : S.paletteWidth, tile);
    };
    function openItem(id) {
      tray = null;
      folded = null;
      find.value = '';
      cmd(id.startsWith('tool:') ? 'tool' : 'action', { id });
    }
    find.oninput = () => {
      const q = find.value.trim().toLowerCase();
      tray = q ? 'search' : null;
      if (q) {
        const matches = ALL.filter(([id, , name, key, desc]) =>
          [name, key, id.split(':').pop(), desc].join(' ').toLowerCase().includes(q)
        );
        toolResults.replaceChildren(
          ...matches.map(([id, ic, label, key]) =>
            icon(
              label,
              (ICON[ic] || '') + '<span>' + label + '</span>' + (key ? '<kbd>' + key + '</kbd>' : ''),
              () => openItem(id),
              ''
            )
          )
        );
        if (!matches.length) toolResults.append(hint('No matching tools. Try a different name.'));
      }
      apply(S);
    };
    find.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        find.value = '';
        find.oninput();
        find.blur();
      }
      if (e.key === 'Enter' && tray === 'search') toolResults.querySelector('button')?.click();
    };
    const recentTitle = el('strong', {}, 'Ready to edit');
    const recentMeta = el('span', {}, 'No changes yet');
    const shortcuts = el('div', { class: 'mx-shortcuts' });
    for (const id of ['tool:select', 'tool:shape', 'tool:sticky', 'tool:blurElement']) {
      const [, ic, label, key] = toolsById.get(id);
      shortcuts.append(
        icon(label, ICON[ic] + '<span>' + label + '</span><kbd>' + key + '</kbd>', () => openItem(id), 'mx-link')
      );
    }
    links.replaceChildren(
      el(
        'button',
        { class: 'mx-summary', type: 'button', title: 'Open edit history', onclick: action('history') },
        el('span', { class: 'mx-art', html: W.ribbon() }),
        recentTitle,
        recentMeta
      ),
      el('div', { class: 'mx-caps' }, 'Quick access'),
      shortcuts,
      icon(
        'Lab and Workbench',
        ICON.flask + '<span>Lab and Workbench</span>' + ICON.chev,
        () => toggleTray('lab'),
        'mx-link lablink'
      )
    );

    const dockButton = icon('Dock to side panel', ICON.panel, () => cmd('dock'), 'glyph dock-btn');
    const folds = new Map();
    for (const [key, title] of SECTIONS) {
      const toggle = icon(title, ICON.chev, () => cmd('section', { id: key }), 'fold-group');
      toggle.dataset.foldGroup = key;
      folds.set(key, toggle);
    }
    function buildStrip(order) {
      const floating = root.classList.contains('floating');
      const seq = (key, base) =>
        order?.[key]?.length ? [...new Set([...order[key].filter((x) => base.includes(x)), ...base])] : base;
      compactButtons.clear();
      if (floating) {
        strip.replaceChildren(grip, dockButton, menuIcon);
        root.append(resizeFloat);
        footer.remove();
      } else {
        palette.replaceChildren();
        compactHeader.append(menuIcon);
        footer.prepend(help);
        strip.replaceChildren(compactHeader, modes, originRow, pad);
        root.append(footer);
      }
      const group = (key, buttons) => {
        buttons.forEach((b) => (b.dataset.group = key));
        if (floating) {
          strip.append(folds.get(key), ...buttons);
        } else palette.append(...buttons);
      };
      group(
        'tools',
        seq(
          'tools',
          'select text hide draw eraser paint style spot addtext arrow shape emoji layers'
            .split(' ')
            .map((k) => (k === 'layers' ? 'action:' : 'tool:') + k)
        ).map(toolButton)
      );
      group(
        'advanced',
        seq(
          'advanced',
          ['blurElement', 'image', 'move', 'anonymize', 'notepad', 'sticky'].map((k) => 'tool:' + k)
        ).map(toolButton)
      );
      group('lab', [labs]);
      group(
        'actions',
        seq(
          'actions',
          ['reset', 'undo', 'redo', 'history', 'exportPng', 'exportPdf'].map((k) => 'action:' + k)
        ).map(toolButton)
      );
      group(
        'library',
        seq('library', floating ? LIBRARY.map((r) => r[0]) : ['action:saveSession', 'action:loadSession']).map(
          toolButton
        )
      );
      if (floating)
        strip.append(
          el(
            'div',
            { class: 'float-end' },
            help,
            stopIcon,
            icon('Close Studio', ICON.close, () => cmd('close'))
          )
        );
      labMenu.replaceChildren(
        ...seq(
          'lab',
          LAB.map((r) => r[0])
        ).map((id) => {
          const [, key, name] = toolsById.get(id);
          return icon(
            name,
            ICON[key] + '<span>' + name + '</span>',
            () => {
              tray = null;
              cmd(id.startsWith('tool:') ? 'tool' : 'action', { id });
            },
            ''
          );
        })
      );
    }
    function compact(s, ord, live) {
      quick.hidden = !live;
      undoBtn.disabled = !s.canUndo;
      redoBtn.disabled = !s.canRedo;
      const floating = !!(opts.dockSide && s.floating && s.view === 'compact');
      const switching = root.classList.contains('floating') !== floating;
      if (switching) {
        root.classList.toggle('floating', floating);
        root.classList.toggle('native', !floating);
        stripKey = null;
        tray = null;
        folded = null;
        tip.hidden = true;
        resizeFloat.remove();
        root.removeAttribute('style');
        drawer.removeAttribute('style');
      }
      modes.hidden = !live;
      for (const button of modes.children)
        button.setAttribute('aria-pressed', String(button.dataset.mode === s.view));
      if (s.view !== 'compact') {
        if (modes.parentNode !== shell) header.after(modes);
        if (lastCard) {
          rows[lastCard].after(cards[lastCard]);
          lastCard = null;
        }
        if (rstBox.parentNode !== main) main.prepend(rstBox);
        if (noconn.parentNode !== shell) shell.insertBefore(noconn, main);
        tray = null;
        return;
      }
      if (ord !== stripKey) {
        buildStrip(s.order);
        stripKey = ord;
      }
      if (!floating && modes.parentNode !== strip) compactHeader.after(modes);
      strip.hidden = !live;
      footer.hidden = !live;
      for (const b of strip.querySelectorAll('[data-group]')) b.hidden = !!s.collapsed?.includes(b.dataset.group);
      if (floating) {
        for (const [key, toggle] of folds) {
          const closed = !!s.collapsed?.includes(key);
          const title = groupHeads.get(key).textContent;
          toggle.title = (closed ? 'Expand ' : 'Collapse ') + title;
          toggle.setAttribute('aria-label', toggle.title);
          toggle.setAttribute('aria-expanded', String(!closed));
        }
        if (labs.hidden && tray === 'lab') tray = null;
      } else {
        hiddenGroups.hidden = !s.collapsed?.length;
        for (const b of hiddenGroups.children) b.hidden = !s.collapsed?.includes(b.dataset.reveal);
        if (!drag) paintScale(s.paletteWidth, s.tileSize || 36);
        hostLabel.textContent = s.host || 'Current page';
        hostLabel.title = hostLabel.textContent;
        recentTitle.textContent = s.undoN ? 'Session history' : 'Ready to edit';
        recentMeta.textContent = (s.layers?.length || 0) + ' layers  ·  ' + (s.undoN || 0) + ' changes';
        if (!palette.querySelector('button:hover')) defaultTag();
      }
      for (const [id, b] of compactButtons) {
        b.setAttribute('aria-pressed', rows[id].getAttribute('aria-pressed'));
        b.disabled = rows[id].disabled;
      }
      labs.setAttribute('aria-pressed', String(tray === 'lab'));
      menuIcon.setAttribute('aria-pressed', String(tray === 'menu'));
      help.setAttribute('aria-pressed', String(s.panel === 'shortcuts'));
      const active =
        Object.keys(cards).find(
          (id) => !cards[id].hidden && id !== 'tool:notepad' && !id.startsWith('action:bench:')
        ) || Object.keys(cards).find((id) => !cards[id].hidden);
      if (active !== folded) folded = null;
      if (floating && (switching || compactButtons.get(active)?.hidden)) folded = active || null;
      const id = !tray && live && !folded ? active : null;
      if (lastCard && lastCard !== id) rows[lastCard].after(cards[lastCard]);
      lastCard = id;
      const content = !live
        ? noconn
        : tray === 'menu'
          ? trayMenu
          : tray === 'search'
            ? toolResults
            : tray === 'lab'
              ? labMenu
              : id
                ? cards[id]
                : floating
                  ? null
                  : links;
      if (s.restore && live) {
        if (drawer.firstChild !== rstBox) drawer.prepend(rstBox);
      } else if (rstBox.parentNode !== main) main.prepend(rstBox);
      if ((slot.firstChild || null) !== (content || null)) {
        slot.replaceChildren(...(content ? [content] : []));
        drawer.scrollTop = 0;
      }
      info.textContent = tray || (s.tool && (folded || s.status?.includes(' — '))) ? '' : s.status || '';
      drawer.hidden = !content && !s.restore && !info.textContent;
      if (floating) placeFloat();
    }

    const PANELKEYS = {
      'action:pagelab': 'pagelab',
      'action:layers': 'layers',
      'action:history': 'history',
      'action:kits': 'kits',
      'action:rules': 'rules',
      'action:reset': 'reset',
      'action:exportPng': 'exportPng',
      'action:exportPdf': 'exportPdf',
      'action:saveSession': 'saveSession',
      'action:loadSession': 'loadSession',
      'action:shortcuts': 'shortcuts',
    };
    let lastOrder = null;
    function apply(s) {
      S = s;
      root.dataset.theme = s.theme || 'dark';
      root.dataset.density = s.density || 'comfortable';
      root.dataset.view = s.view || 'list';
      const light = s.theme === 'light';
      themeBtn.innerHTML = ICON[light ? 'moon' : 'sun'];
      themeBtn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      for (const [id, head] of groupHeads) {
        const collapsed = !!s.collapsed?.includes(id);
        head.parentNode.classList.toggle('closed', collapsed);
        head.setAttribute('aria-expanded', String(!collapsed));
      }
      const host = s.host || '';
      siteAv.textContent = host.replace(/^www\./, '')[0] || 'M';
      siteName.textContent = host || 'No page connected';
      siteSub.textContent =
        s.connected === false ? 'Not connected' : s.tool || s.bench ? 'Editing…' : 'Studio ready';
      const edits = (s.undoN || 0) > 0;
      promoT.textContent = edits ? 'Keep your work' : 'Audit this page';
      promoP.textContent = edits
        ? 'Export your edits as a session you can reload later.'
        : 'Score contrast, accessibility and structure in one click.';
      promoB.textContent = edits ? 'Export session' : 'Run audit';
      promoAct = edits
        ? () => cmd('action', { id: 'action:saveSession' })
        : () => cmd('benchQuick', { tab: 'design' });
      const live = s.connected !== false;
      noconn.hidden = live;
      main.hidden = !live;
      const ord = JSON.stringify(s.order || null);
      if (ord !== lastOrder) {
        lastOrder = ord;
        applyOrder(s.order || defaultOrder());
      }
      for (const [id, b] of Object.entries(rows)) {
        const on =
          id === 'tool:notepad'
            ? !!s.notes
            : id.startsWith('action:bench:')
              ? s.bench === id.slice(13)
              : PANELKEYS[id]
                ? s.panel === PANELKEYS[id]
                : s.tool === id;
        b.setAttribute('aria-pressed', String(!!on));
        if (cards[id]) cards[id].hidden = !on;
      }
      if (counts['action:undo']) {
        const n = s.undoN || 0;
        counts['action:undo'].hidden = !n;
        counts['action:undo'].textContent = n;
        rows['action:undo'].disabled = !s.canUndo;
      }
      if (counts['action:redo']) {
        const n = s.redoN || 0;
        counts['action:redo'].hidden = !n;
        counts['action:redo'].textContent = n;
        rows['action:redo'].disabled = !s.canRedo;
      }
      status.textContent = s.status || '';
      compact(s, ord, live);
      syncers.forEach((f) => {
        try {
          f(s);
        } catch (e) {}
      });
      cards['tool:text'].querySelectorAll('.num').forEach((n) => (n.textContent = O(s).textSize || 16));
    }
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        menu.hidden = true;
        if (tray) {
          tray = null;
          apply(S);
        } else if (!e.defaultPrevented) cmd('esc');
      }
    });
    bridge.onState(apply);
    apply(S);
    return { root, apply };
  }
  window.MorphixPanel = {
    mount,
    ICON,
    LOGO,
    LAB,
    SHORTCUTS,
    SHORTCUT_GROUPS,
    TOOLS,
    ADV,
    ACTIONS,
    LIBRARY,
    COLORS,
    defaultOrder,
    ALL,
  };
})();
