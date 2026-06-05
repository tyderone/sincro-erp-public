import React from 'react';

interface ProductImageGraphicProps {
  imgType: string;
}

export default function ProductImageGraphic({ imgType }: ProductImageGraphicProps) {
  const classStr = "w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-500 overflow-hidden shrink-0";
  
  if (imgType === 'backpack') {
    return (
      <div className={classStr} id="graphic-backpack">
        <svg className="w-6 h-6 stroke-slate-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.453.254-.75.254H2.4a.75.75 0 0 1-.75-.75V8.706c0-1.081.768-2.015 1.837-2.175a48.114 48.114 0 0 1 3.413-.387m13.2 0c-.512-.053-1.03-.09-1.551-.109m-11.4 0c.512-.053 1.03-.09 1.551-.109m0 0V4.08c0-1.011.754-1.843 1.759-1.928a48.513 48.513 0 0 1 3.085 0C13.246 2.237 14 3.069 14 4.08v.431M8.1 5.407A48.11 48.11 0 0 1 12 5.25c1.314 0 2.61.053 3.9.157" />
        </svg>
      </div>
    );
  }
  if (imgType === 'pants') {
    return (
      <div className={classStr} id="graphic-pants">
        <svg className="w-6 h-6 stroke-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125V21m0 0h3.75V3.75h-15V21h3.75" />
        </svg>
      </div>
    );
  }
  if (imgType === 'phone') {
    return (
      <div className={classStr} id="graphic-phone">
        <svg className="w-6 h-6 stroke-teal-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-6 15h9" />
        </svg>
      </div>
    );
  }
  if (imgType === 'shoes') {
    return (
      <div className={classStr} id="graphic-shoes">
        <svg className="w-6 h-6 stroke-amber-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
        </svg>
      </div>
    );
  }
  return (
    <div className={classStr} id="graphic-default">
      <svg className="w-6 h-6 stroke-rose-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
      </svg>
    </div>
  );
}
