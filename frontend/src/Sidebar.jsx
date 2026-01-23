import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";
import { UserButton, useUser, useAuth } from "@clerk/clerk-react"; 
import blackLogo from "./assets/blacklogo.png"; 

function Sidebar() {
    const {allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats} = useContext(MyContext);
    const { user } = useUser(); 
    const { getToken } = useAuth();

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

    const getAllThreads = async () => {
        try {
            const token = await getToken();

            const response = await fetch(`${API_URL}/api/thread`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error("Failed to fetch");
            const res = await response.json();
            const filteredData = res.map(thread => ({threadId: thread.threadId, title: thread.title}));
            setAllThreads(filteredData);
        } catch(err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if(user) getAllThreads();
    }, [currThreadId, user]) 


    const createNewChat = () => {
        setNewChat(true);
        setPrompt("");
        setReply(null);
        setCurrThreadId(uuidv1());
        setPrevChats([]);
    }

    const changeThread = async (newThreadId) => {
        setCurrThreadId(newThreadId);
        try {
            const token = await getToken(); 
            const response = await fetch(`${API_URL}/api/thread/${newThreadId}`, {
                headers: {
                    "Authorization": `Bearer ${token}` 
                }
            });
            const res = await response.json();
            setPrevChats(res);
            setNewChat(false);
            setReply(null);
        } catch(err) {
            console.log(err);
        }
    }   

    const deleteThread = async (threadId) => {
        try {
            const token = await getToken(); 
            const response = await fetch(`${API_URL}/api/thread/${threadId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}` 
                }
            });
            
            if (response.ok) {
                setAllThreads(prev => prev.filter(thread => thread.threadId !== threadId));
                if(threadId === currThreadId) {
                    createNewChat();
                }
            }
        } catch(err) {
            console.log(err);
        }
    }

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
                <img src={blackLogo} alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>

            <ul className="history">
                {
                    allThreads?.map((thread, idx) => (
                        <li key={idx} 
                            onClick={(e) => changeThread(thread.threadId)}
                            className={thread.threadId === currThreadId ? "highlighted": " "}
                        >
                            {thread.title}
                            <i className="fa-solid fa-trash"
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    deleteThread(thread.threadId);
                                }}
                            ></i>
                        </li>
                    ))
                }
            </ul>
 
            <div className="sign" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px' }}>
                <UserButton />
                <p style={{ margin: 0, fontWeight: 'bold' }}>
                   {user?.firstName || "User"}
                </p>
            </div>
        </section>
    )
}

export default Sidebar;