export function translator(english: boolean) {
  return (zh: string, en: string) => english ? en : zh;
}

const categories: Record<string, string> = {
  实战笔记: 'Field notes',
  操作手册: 'Guides',
  灵感记录: 'Ideas',
};

export function categoryLabel(title: string, en: boolean) {
  return en ? categories[title] ?? title : title;
}
