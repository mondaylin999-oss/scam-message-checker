# Scam Message Checker

**Hackathon:** CodeStorm X  
**Round 1 idea brief** (PDF stand-in for the requested PPT)  
**Prepared for:** Monday Lin Paing Kee  
**Note:** Local prototype packaging only. This document is not a submission.

## Problem

People receive SMS, email, and chat messages that pretend to be a bank, courier, tax office, or prize desk. The message often creates urgency, asks for an OTP or fee, and pushes a link. Many readers are unsure which details are warning signs, and they act before they can ask someone they trust.

## Who faces it

- Students and first-time banking users
- Older adults who receive frequent SMS alerts
- Families who share a phone and need a second opinion
- Anyone who wants a calm explanation before clicking or paying

## How the idea helps

Scam Message Checker is a defensive helper. The user pastes a suspicious message. The app looks for common warning signs such as urgency, a request for an OTP or PIN, an unexpected prize, a fee or gift-card demand, a pushed link, or a secrecy request. It then explains those signs in plain language and lists safer next steps: do not click, do not share codes, and verify through an official channel the user already knows.

The tool does not attack systems, collect credentials, or teach anyone how to write a scam. It helps a reader slow down and choose a safer action.

## What will be built

A working local web prototype with:

- A paste box and seeded sample messages
- A local rule checker that scores warning signs
- A result view with risk level, explanations, and safer next steps
- A short history of recent checks
- A README so a reviewer can install, start, and try the main workflow on localhost

The prototype runs with Node.js and seeded JSON data. It does not need a paid API key. A later version could add more languages or a community report button, but the first build proves the core defensive job: paste a message, see the warning signs, and get safer next steps.

## Technology and approach

- Node.js and Express for a local server
- A small HTML, CSS, and JavaScript frontend
- Seeded sample messages stored in the repo
- Local pattern checks, with no external AI service

## Limits

The checker can miss a new scam style, and a clean result is not proof that a sender is genuine. When money or account access is at risk, the user should contact the bank or organisation through an official channel.
