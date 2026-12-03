/**
 * الاسم المقترح للتجميعة حين لا يكتب صاحبها اسماً.
 *
 * كان «تجميعة» + تاريخ اليوم، وهذا يضلّل من عنده أكثر من تجميعة: تجميعتان
 * في اليوم نفسه تحملان الاسم نفسه، والتاريخ لا يقول أيّهما الـ5070 وأيّهما
 * الـ9070 XT (طلب نوّاف 2026-12-03). فصار الاسم من القطعتين اللتين تميّزان
 * التجميعة: الكرت ثمّ المعالج — «RTX 5070 Ti + Ryzen 7 9800X3D».
 *
 * والتكرار يُحسم في الخادم (`uniqueBuildName`) لأنّ الباني لا يعرف أسماء
 * تجميعات المستخدم الأخرى.
 */

type Named = { name: string } | null | undefined;

/** «GeForce RTX 5070 EAGLE OC ICE 12G» ← «RTX 5070»، «Radeon RX 9070 XT» ← «RX 9070 XT» */
export function gpuShortName(name: string): string {
  const m = name.match(/\b(RTX|GTX|RX|Arc)\s*([A-Z]?\d{3,4})((?:\s+(?:Ti|XTX|XT|SUPER|GRE))*)/i);
  if (!m) return name.trim();
  return `${m[1]} ${m[2]}${m[3]}`.replace(/\s+/g, ' ').trim();
}

/** «Core i9-14900K» ← «i9-14900K»؛ والباقي كما هو («Ryzen 7 9800X3D»، «Core Ultra 9 285») */
export function cpuShortName(name: string): string {
  return name.replace(/^\s*Core\s+(?=i\d)/i, '').trim();
}

export const FALLBACK_BUILD_NAME = 'تجميعة جديدة';

export function suggestBuildName(parts: { cpu?: Named; gpu?: Named }): string {
  const bits = [
    parts.gpu?.name ? gpuShortName(parts.gpu.name) : null,
    parts.cpu?.name ? cpuShortName(parts.cpu.name) : null,
  ].filter(Boolean);
  return bits.length ? bits.join(' + ') : FALLBACK_BUILD_NAME;
}

/**
 * «X» ← «X (2)» إن كان عند المستخدم تجميعةٌ بالاسم نفسه، و«X (3)» إن وُجدت
 * الثانية… — للاسم المقترح والمكتوب معاً: تجميعتان باسمٍ واحد مضلّلتان أيّاً
 * كان مصدر الاسم.
 */
export function uniqueBuildName(name: string, taken: Iterable<string>): string {
  const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
  const set = new Set([...taken].map(norm));
  const base = norm(name);
  if (!set.has(base)) return base;
  for (let n = 2; ; n++) {
    const candidate = `${base} (${n})`;
    if (!set.has(candidate)) return candidate;
  }
}
