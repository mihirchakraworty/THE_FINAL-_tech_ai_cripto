import { useEffect, useState } from 'react';
import LoginHome from './LoginHome';
import Workspace from './Workspace';
import './Portal.css';
import './theme.css';
import './CompactDashboard.css';

export default function App(){
 const [route,setRoute]=useState(window.location.hash||'#/');
 useEffect(()=>{const change=()=>setRoute(window.location.hash||'#/');window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change)},[]);
 const isLanding=route==='#/'||route===''||route==='#signup'||route==='#forgot-password';
 return isLanding?<LoginHome/>:<Workspace route={route}/>;
}
