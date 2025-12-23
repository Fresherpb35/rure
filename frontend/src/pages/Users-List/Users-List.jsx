// pages/UsersListPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  collection,
  onSnapshot,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";

import { db } from "../../config/firebase";
import { getChatId } from "../../utils/chatHelpers";
import { useCall } from "../../context/CallContext";

import SidebarNavigation from "../../components/layout/SidebarNavigation";
import MobileBottomNav from "../../components/layout/MobileBottomNav";
import Header from "../../components/layout/Header";
import CurrentUserCard from "../../components/chat/CurrentUserCard";
import UserCard from "../../components/chat/UserCard";
import ChatBox from "../../components/chat/ChatBox";

const UsersListPage = () => {
  const navigate = useNavigate();
  const { startCall } = useCall();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [lastMessages, setLastMessages] = useState({});
  const [loading, setLoading] = useState(true);

  /* ---------------- AUTH & CURRENT USER ---------------- */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(getAuth(), async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      const userRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userRef);

      const baseData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
        online: true,
        lastSeen: new Date(),
        updatedAt: new Date()
      };

      if (!userDoc.exists()) {
        await setDoc(userRef, {
          ...baseData,
          createdAt: new Date(),
          bio: ""
        });
      } else {
        await updateDoc(userRef, {
          online: true,
          lastSeen: new Date()
        });
      }

      const updatedDoc = await getDoc(userRef);
      setCurrentUser({ uid: user.uid, ...updatedDoc.data() });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  /* ---------------- FETCH USERS ---------------- */
  useEffect(() => {
    if (!currentUser) return;

    const usersRef = collection(db, "users");
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const users = snapshot.docs
        .map((d) => ({ uid: d.id, ...d.data() }))
        .filter((u) => u.uid !== currentUser.uid);

      setAllUsers(users);
    });

    return () => unsubscribe();
  }, [currentUser]);

  /* ---------------- LAST MESSAGE ---------------- */
  useEffect(() => {
    if (!currentUser || !allUsers.length) return;

    const unsubscribers = allUsers.map((user) => {
      const chatId = getChatId(currentUser.uid, user.uid);
      const chatRef = doc(db, "chats", chatId);

      return onSnapshot(chatRef, (snap) => {
        if (snap.exists()) {
          setLastMessages((prev) => ({
            ...prev,
            [user.uid]: {
              text: snap.data().lastMessage || "",
              timestamp: snap.data().lastMessageTime,
              unreadCount: snap.data()[`unreadCount_${currentUser.uid}`] || 0
            }
          }));
        } else {
          setLastMessages((prev) => ({
            ...prev,
            [user.uid]: { text: "", timestamp: null, unreadCount: 0 }
          }));
        }
      });
    });

    return () => unsubscribers.forEach((u) => u());
  }, [currentUser, allUsers]);

  const handleCallUser = (user, type = "audio") => {
    if (!currentUser) return;

    startCall({
      type,
      caller: currentUser,
      receiver: user,
      channel: `call_${getChatId(currentUser.uid, user.uid)}`
    });
  };

  const filteredUsers = allUsers.filter((user) =>
    (user.displayName || user.email || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50">
        <p className="text-xl">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-pink-50">
      <SidebarNavigation />

      <div className="flex-1 flex flex-col lg:ml-64">
        <Header allUsers={allUsers} />

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* USERS LIST - Always visible on desktop, full screen on mobile when no chat */}
          <div
            className={`
              ${selectedUser ? "hidden lg:flex" : "flex"}
              flex-col w-full lg:w-96 bg-white border-r lg:border-r
            `}
          >
            <CurrentUserCard user={currentUser} />

            <div className="p-4 border-b">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-gray-500 mt-8">No users found</p>
              ) : (
                filteredUsers.map((user) => (
                  <UserCard
                    key={user.uid}
                    user={user}
                    onSelect={() => setSelectedUser(user)}
                    onCall={() => handleCallUser(user, "audio")}
                    onVideo={() => handleCallUser(user, "video")}
                    isSelected={selectedUser?.uid === user.uid}
                    lastMessage={lastMessages[user.uid]}
                  />
                ))
              )}
            </div>
          </div>

          {/* CHAT BOX - Full screen on mobile when selected, side on desktop */}
          <div className={`${selectedUser ? "flex" : "hidden lg:flex"} flex-1`}>
            {selectedUser ? (
              <ChatBox
                user={selectedUser}
                currentUser={currentUser}
                onClose={() => setSelectedUser(null)}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50 hidden lg:flex">
                <div className="text-center">
                  <p className="text-2xl text-gray-400 mb-4">👋</p>
                  <p className="text-xl text-gray-600">Select a user to start chatting</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom nav - only when no chat open */}
      {!selectedUser && <MobileBottomNav />}
    </div>
  );
};

export default UsersListPage;