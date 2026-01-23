import './App.css';
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import { MyContext } from "./MyContext.jsx";
import { useState } from 'react';
import { v1 as uuidv1 } from "uuid";
import { SignedIn, SignedOut, SignIn, UserButton } from "@clerk/clerk-react";

function App() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]); //stores all chats of curr threads
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads
  };

  return (
    <div className='app'>
      
      <SignedOut>
        <div style={{ 
            height: "100vh", 
            width: "100vw",
            display: "flex", 
            justifyContent: "center", 
            alignItems: "center", 
            backgroundColor: "#212121" 
        }}>
          
          <SignIn forceRedirectUrl="/"/>
        </div>
      </SignedOut>

      <SignedIn>
        <MyContext.Provider value={providerValues}>
            
            <div style={{ position: 'absolute', top: '15px', right: '20px', zIndex: 1000 }}>
                <UserButton />
            </div>

            <Sidebar></Sidebar>
            <ChatWindow></ChatWindow>

        </MyContext.Provider>
      </SignedIn>

    </div>
  )
}

export default App