export const siteName = '任孟锴的个人网站';
export const siteDescription = '任孟锴，石家庄独立开发者、纬蚂科技创办人。记录河北工厂网、MedAtlas、AutoForge 的开发案例，分享软件交付与 AI 编码代理的实践。';

export function personSchema(site: URL) {
  return {
    '@type': 'Person',
    '@id': new URL('/about#renmengkai', site).href,
    name: '任孟锴',
    alternateName: 'renmk',
    url: new URL('/about', site).href,
    email: 'hi@mengkai.ren',
    jobTitle: '独立开发者',
    worksFor: { '@type': 'Organization', name: '纬蚂科技（上海）有限公司' },
    sameAs: ['https://github.com/renmengkai'],
  };
}
