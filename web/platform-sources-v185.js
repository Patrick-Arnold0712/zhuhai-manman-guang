(function(root){'use strict';
 const pools=[PLACES,BIRTHDAY_OPTIONS,CAKE_OPTIONS];
 function all(id,apply){const seen=new Set();for(const pool of pools)for(const p of pool)if(p.id===id&&!seen.has(p)){seen.add(p);apply(p);}}
 const checkedOn='2026-11-29',closedUrl='https://www.dianping.com/shop/k2cmcOuMxXkw6sYl';
 all('birthday-maree-youtehui',p=>{p.businessClosed=true;p.businessStatus='点评门店页标注商户关门；不纳入附近推荐';p.priceText='点评当前标注商户关门；历史套餐不作为可用报价';p.publicOffers=[];p.listedTotal=null;p.reference=null;p.terms='11月29日点评页面名称为MAREE·玛囍（万象汇店），地址银桦路102号优特汇广场地上一层L121，与此记录相符。页面标注商户关门；保留历史资料与入口，不推荐直接前往。'+(p.terms||'');p.platformLinks={...p.platformLinks,dianping:{url:closedUrl,kind:'store',checkedOn,note:'当前页面标注商户关门'}};SOURCES['dp-v185-maree-closed']={title:'玛囍优特汇L121 · 点评关门提示（2026.11.29）',url:closedUrl};p.source=[...new Set([...(Array.isArray(p.source)?p.source:[]),'dp-v185-maree-closed'])];});
 all('birthday-konoba-gongbei',p=>{p.businessClosed=true;p.businessStatus='同地址门店名称与菜系发生冲突，暂不推荐直接前往';p.publicOffers=[];p.listedTotal=null;p.reference=null;p.priceText='历史西餐套餐已停用；同地址当前页面为摩蕊小厨房，需重新核对';p.terms='11月29日点评同地址门店页显示MORE Kitchen摩蕊小厨房（玖洲道店），九洲大道西2108号兰埔花园1栋6号101，当前套餐为台味饭类；不能视为旧KONOBA西餐套餐仍可用。'+(p.terms||'');p.platformLinks={...p.platformLinks,dianping:{url:'https://www.dianping.com/shop/H7Eq0e2om0v27kgF',kind:'store',checkedOn,note:'同地址当前名称与菜系不一致，旧套餐不保证可用'}};});
 const entries=[{id:'xjh',url:'https://www.dianping.com/shop/H5Pzd7CBKdhxYERN',name:'新佳濠横琴生蚝鸡火锅（桂花路店）'},{id:'zhanji',url:'https://www.dianping.com/shop/k3mgOnfIXRmGqZCA',name:'湛记烧蚝店（中大店）'}];
 for(const entry of entries)all(entry.id,p=>{p.platformLinks={...p.platformLinks,dianping:{url:entry.url,kind:'store',checkedOn,note:'点评搜索结果名称与分店已匹配，详情套餐未复核'}};const key='dp-v185-'+entry.id;SOURCES[key]={title:entry.name+' · 点评搜索所示本店入口',url:entry.url};p.source=[...new Set([...(Array.isArray(p.source)?p.source:[]),key])];});
 root.PlannerPublicSources185={checkedOn,closed:[closedUrl],newStoreEntries:entries};
})(globalThis);
