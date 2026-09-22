
# JUIT Student Hub

## Overview

The JUIT Student Hub is a centralised website that brings together the different digital platforms currently used by Jaypee University of Information Technology (JUIT).

At the moment, students have to use multiple separate platforms for things such as timetables, attendance, results, fees, assignments, notes, and the mess schedule.

The goal of this project is to provide **one central place where students can access all of these platforms and information**.

---

# Current University Platforms

The university currently uses the following platforms:

## 1. Timetable

The university already has a very good timetable application built by a senior student.

It is a **Progressive Web App (PWA)** and already provides the timetable functionality students need.

There is existing documentation from the developer:

> **"How the Timetable PWA Works"**

This documentation should be used to understand how the existing timetable system works before deciding how it should be incorporated into the JUIT Student Hub.

The existing timetable application should be treated as an existing part of the university's digital ecosystem rather than unnecessarily rebuilding it from scratch.

---

## 2. Campus Lynx

**Campus Lynx** is the university's main student portal.

It contains student-specific information, including:

* Attendance
* Results
* Fees
* Other student-related information

This is sensitive information and is accessed through the student's university credentials.

The JUIT Student Hub should account for Campus Lynx as one of the main platforms students need to access.

---

## 3. Mess Timetable

The university has a separate timetable for the mess.

The mess timetable changes approximately **once a month**.

At the moment, this would require manually updating the information whenever the new timetable is released.

For the initial version, the mess timetable can be updated manually.

Eventually, the goal is to create a system that can **automatically update the mess timetable**, reducing the amount of manual work required.

---

## 4. Moodle

**Moodle** is the university's platform for coursework and academic materials.

It is used for:

* Assignments
* Notes uploaded by teachers
* Course materials
* Student homework submissions

Students use Moodle both to access material provided by teachers and to submit their own work.

Moodle is therefore another major platform that should be included in the JUIT Student Hub.

---

# Basic Structure

The JUIT Student Hub will bring the current university platforms together into one central website.

The current structure is:

```
                      JUIT STUDENT HUB
                              │
          ┌───────────────────┼───────────────────┐
          │                   │                   │
      TIMETABLE          CAMPUS LYNX           MOODLE
          │                   │                   │
      Classes             Attendance          Assignments
                         Results              Notes
                         Fees                 Course Material
                         Other Info           Homework
                              │
                              │
                           MESS
                              │
                       Mess Timetable
```

The website should act as the central place for accessing these different university systems instead of students having to separately navigate between them.

---

# Initial Scope

The initial version of the project will focus on these four areas:

### Timetable

Use the existing timetable PWA and its documentation as the reference.

### Campus Lynx

Provide access to the university's student portal containing attendance, results, fees and other student information.

### Mess

Display the current monthly mess timetable, initially maintained manually.

### Moodle

Provide access to the platform used for assignments, notes, course materials and homework submissions.

---

# Future Expansion

The four platforms above are the **basic starting point** of the project.

Additional university platforms and features can be added later as the project develops.

The initial goal is simply to bring the existing university platforms together into **one central JUIT Student Hub**.
