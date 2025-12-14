<img width="1883" height="948" alt="image" src="https://github.com/user-attachments/assets/070c1bd9-5b81-4bd2-a877-3e71758dc317" /># 🎮 Proof of Habit — Reward-Based On-Chain Game on IOTA

Proof of Habit is a **unique on-chain dApp built on the IOTA network** that gamifies daily habits and rewards user consistency with tokens.  
The project demonstrates how **Move smart contracts**, **object ownership**, and **secure reward logic** can be combined to build a fair and extensible Web3 game.

---

<img width="1883" height="948" alt="image" src="https://github.com/user-attachments/assets/23a26552-b72c-4b41-9574-a243929085e0" />


## 🚀 Overview

Users create a **Habit object** on-chain and perform daily check-ins.  
Maintaining streaks increases their level, which unlocks **token rewards** that can be claimed securely and transparently.

The system is designed to:
- Prevent cheating and double-claiming
- Encourage long-term engagement
- Be simple, verifiable, and extensible

---

## ✨ Key Features

- 🧠 **On-chain habit tracking**
- 🔥 **Daily streak & level system**
- 🎁 **Token rewards based on milestones**
- 🔐 **Owner-only actions (secure by design)**
- 📦 **Object-based architecture (IOTA Move)**
- 🧪 **Deployed on IOTA Testnet**

---

## 🏗️ Architecture

### Smart Contracts
- **Habit Manager**
  - Creates and manages Habit objects
  - Handles daily check-ins
  - Emits events for off-chain indexing

- **Reward System**
  - Calculates rewards based on levels
  - Prevents double reward claims
  - Designed for future fungible token integration

### Core Objects

```move
struct Habit has key {
    id: UID,
    owner: address,
    name: String,
    streak: u64,
    last_checkin_day: u64,
    level: u8,
}
