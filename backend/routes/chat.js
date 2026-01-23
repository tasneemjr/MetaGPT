import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";
import { ClerkExpressRequireAuth } from '@clerk/clerk-sdk-node'; // <--- 1. Import Clerk

const router = express.Router();

// 2. Apply the Gatekeeper. All routes below this line require a Login.
router.use(ClerkExpressRequireAuth());

// Test Route (Now Secured)
router.post("/test", async(req, res) => {
    try {
        const thread = new Thread({
            userId: req.auth.userId, // <--- Save with User ID
            threadId: "abc",
            title: "Testing New Thread2"
        });

        const response = await thread.save();
        res.send(response);
    } catch (err) {
        console.log(err);
        res.status(500).json({error: "Failed to save in DB"});
    }
});

// Get all threads (ONLY for the logged-in user)
router.get("/thread", async(req, res) => {
    try{
        // 3. Find threads where userId matches the logged-in user
        const threads = await Thread.find({ userId: req.auth.userId }).sort({updatedAt: -1});
        res.json(threads);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch threads"});
    }
});

// Get specific thread
router.get("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;
    try {
        // 4. Ensure the user owns this specific thread
        const thread = await Thread.findOne({ threadId, userId: req.auth.userId });

        if(!thread){
            return res.status(404).json({error: "Thread not found"});
        }

        res.json(thread.messages);
    } catch (err){
        console.log(err);
        res.status(500).json({error: "Failed to fetch chat"});
    }
});

// Delete thread
router.delete("/thread/:threadId", async (req, res) => {
    const {threadId} = req.params;
    try {
        // 5. Delete only if the user owns it
        const deletedThread = await Thread.findOneAndDelete({ threadId, userId: req.auth.userId });

        if(!deletedThread){
            return res.status(404).json({error: "Thread not found"});
        }

        res.status(200).json({success: "Thread deleted successfully"});
    } catch(err){
        console.log(err);
        res.status(500).json({error: "Failed to delete thread"});
    }
});

// Create/Update Chat
router.post("/chat", async (req, res) => {
    const {threadId, message} = req.body;
    const userId = req.auth.userId; // <--- Get the user ID from Clerk

    if(!threadId || !message){
        return res.status(400).json({error: "missing required fields"});
    }

    try {
        // 6. Find thread belonging to THIS user
        let thread = await Thread.findOne({ threadId, userId });

        if(!thread) {
            // Create a new thread with the userId
            thread = new Thread({
                userId,      // <--- Critical: Assign owner
                threadId,
                title: message.substring(0, 50), // Optional: Use first 50 chars as title
                messages: [{role: "user", content: message}]
            });
        } else {
            thread.messages.push({role: "user", content: message});
        }

        const assistantReply = await getOpenAIAPIResponse(message);

        thread.messages.push({role: "assistant", content: assistantReply});
        thread.updatedAt = new Date();
        
        await thread.save();
        res.json({reply: assistantReply});

    } catch (err) {
        console.log(err);
        res.status(500).json({error: "something went wrong"});
    }
});

export default router;