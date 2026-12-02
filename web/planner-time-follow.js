(function(root){'use strict';
 const M=root.PlannerModel,J=root.PlannerJourney,S=root.PlannerSchedule,T=root.PlannerTimes;
 function locate(state,id,actor){for(const day of ['3','4','5']){const rows=J.rows(state,day,actor),row=rows.find(r=>r.id===id||S.activity(r)===id);if(row)return {day,rows,row};}return null;}
 function writeVisible(state,actor,row,start,end){
  const id=S.activity(row),placement=S.placement(state,id,actor),anchor=placement&&['macau','campus'].includes(id)?S.find(state,id,actor):null,offset=anchor?placement.start-anchor.timing.start:0,a=start-offset,b=end===null?null:end-offset;
  if(a<0||a>=2880||(b!==null&&(b<0||b>=2880)))throw Error('顺延会跨出可安排的日期范围，请分段调整。');
  let next=M.setTime(state,actor,row.timing.key,M.hhmm(a),b===null?'':M.hhmm(b),b!==null&&b>=1440,row.title,a>=1440);
  if(placement){if(!['macau','campus'].includes(id))next=S.set(next,actor,id,placement.day,M.hhmm(start),end===null?'':M.hhmm(end));else if(['4:depart','5:to-campus'].includes(row.id))next=S.set(next,actor,id,placement.day,M.hhmm(start),'');}
  return next;
 }
 function proposal(before,single,id,actor=before.actor){const old=locate(before,id,actor),changed=locate(single,id,actor);if(!old||!changed||old.day!==changed.day)return null;
  const bundle=['macau','campus'].includes(id),oldSet=bundle?old.rows.filter(r=>S.activity(r)===id):[old.row],newSet=bundle?changed.rows.filter(r=>S.activity(r)===id):[changed.row],end=xs=>Math.max(...xs.filter(r=>r.timing).map(r=>r.timing.end??r.timing.start)),delta=end(newSet)-end(oldSet);
  if(!Number.isFinite(delta)||delta<=0)return null;const index=Math.max(...oldSet.map(r=>old.rows.findIndex(x=>x.id===r.id))),follow=old.rows.slice(index+1).filter(r=>r.timing&&r.timing.key),fixed=[];let shifted=single;const changes=[];
  for(const row of follow){if(!S.allowed(row)){fixed.push({title:row.title,at:row.at});continue;}const start=row.timing.start+delta,last=row.timing.end===null?null:row.timing.end+delta,current=locate(shifted,row.id,actor)?.row;if(!current)continue;
   // Store the original visible clock + delta, not the already-recalculated clock + delta.
   shifted=writeVisible(shifted,actor,current,start,last);const updated=locate(shifted,row.id,actor)?.row;changes.push({title:row.title,before:row.at,after:updated?.at||T.label({start,end:last})});
  }
  if(!changes.length)return null;shifted.draft=actor;const warnings=T.warnings({...shifted,day:old.day,draft:actor},old.day,actor);
  return {single,shifted,delta,changes,fixed,warnings,day:old.day};
 }
 let pending=null;
 function offer(before,single,id,hooks,done){let p;try{p=proposal(before,single,id,before.actor);}catch(e){hooks.toast(e.message+' 尚未保存。');return false;}if(!p)return false;
  let dialog=document.getElementById('followTimeDialog');if(!dialog){dialog=document.createElement('dialog');dialog.id='followTimeDialog';dialog.className='sheet';document.body.append(dialog);dialog.addEventListener('click',e=>{const b=e.target.closest('[data-follow-action]');if(!b||!pending)return;const current=pending;if((current.hooks.getState?.()||current.hooks.state).revision!==current.revision){current.hooks.toast('行程已发生变化，请重新修改时间。');dialog.close();pending=null;return;}dialog.close();pending=null;if(b.dataset.followAction==='cancel')return;const next=b.dataset.followAction==='all'?current.p.shifted:current.p.single;current.hooks.update(next,b.dataset.followAction==='all'?'已顺延你后面的安排，请核对衔接提醒。':'已只修改这一段，其余按原计划重新核对。');current.done?.();});}
  pending={p,hooks,revision:before.revision,done};const E=hooks.E;dialog.innerHTML='<div class="sheet-header"><button data-follow-action="cancel">返回修改</button><h2>后面一起顺延吗？</h2></div><div class="detail-content"><p class="follow-intro">这一段结束晚了 <b>'+p.delta+'分钟</b>。</p><p class="muted">建议同步调整后续安排，先看变化再决定。</p><div class="follow-changes">'+p.changes.map(c=>'<article><b>'+E(c.title)+'</b><p><del>'+E(c.before)+'</del><span> → </span><strong>'+E(c.after)+'</strong></p></article>').join('')+'</div>'+p.fixed.map(c=>'<p class="inline-note">'+E(c.title+'：'+c.at+'，固定信息没有跟着顺延，请核对能否赶上。')+'</p>').join('')+p.warnings.map(w=>'<p class="inline-note">'+E(w)+'</p>').join('')+'<p class="muted">只改你的方案；对方的选择保留，相关安排需重新确认。列车时刻、营业时间和预约许可不变。</p><div class="follow-buttons"><button class="solid" data-follow-action="all">后面一起顺延 '+p.delta+'分钟</button><button data-follow-action="single">只修改这一项</button></div></div>';hooks.show('followTimeDialog');return true;
 }
 root.PlannerTimeFollow={proposal,writeVisible,offer};
})(globalThis);
