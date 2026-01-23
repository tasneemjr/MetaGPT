import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";
// 1. Import useAuth to get the token
import { UserButton, useUser, useAuth } from "@clerk/clerk-react"; 

function Sidebar() {
    const {allThreads, setAllThreads, currThreadId, setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats} = useContext(MyContext);
    const { user } = useUser(); 
    // 2. Get the getToken function
    const { getToken } = useAuth();

    const getAllThreads = async () => {
        try {
            // 3. Get the fresh token
            const token = await getToken();

            // 4. Send it in the headers
            const response = await fetch("http://localhost:3000/api/thread", {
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
        // We only fetch if we have a user (to avoid errors on load)
        if(user) getAllThreads();
    }, [currThreadId, user]) // Add user to dependency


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
            const token = await getToken(); // Get Token
            const response = await fetch(`http://localhost:3000/api/thread/${newThreadId}`, {
                headers: {
                    "Authorization": `Bearer ${token}` // Send Token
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
            const token = await getToken(); // Get Token
            const response = await fetch(`http://localhost:3000/api/thread/${threadId}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}` // Send Token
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
                <img src="src/assets/blacklogo.png" alt="gpt logo" className="logo"></img>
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