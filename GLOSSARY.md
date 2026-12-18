# App

A deliberately small web app where people register, log in and see their own details. It exists mainly as a vehicle for learning deployment.

## Language

**User**:
A person who has registered, identified by their email address. There is only one kind of User.
_Avoid_: Account, member, customer, admin

**Session**:
One User's logged-in period on one device. It ends when they log out there or after 7 days without activity, and a User can have several at once.
_Avoid_: Token, login
