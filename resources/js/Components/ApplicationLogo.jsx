export default function ApplicationLogo(props) {
    return (
        <div {...props} className={"flex items-center space-x-2 " + props.className}>
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <span className="text-xl font-black tracking-tighter text-indigo-900">TransConnect</span>
        </div>
    );
}
