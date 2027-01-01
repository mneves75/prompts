------------------------ MODULE Biblioteca ------------------------
EXTENDS Naturals
VARIABLES stored, seen, stars, prior, snapshot, success
vars == <<stored, seen, stars, prior, snapshot, success>>
Ids == {1,2}
Init == /\ stored = {} /\ seen = {} /\ stars = {}
        /\ prior = {} /\ snapshot = {} /\ success = FALSE
Read == /\ seen' = stored
        /\ UNCHANGED <<stored, stars, prior, snapshot, success>>
Write(s, prev, ok) ==
  /\ prior' = stored /\ snapshot' = prev /\ success' = ok
  /\ stored' = IF ok THEN s ELSE stored
  /\ stars' = stars \cap stored'
  /\ UNCHANGED seen
Next == \/ Read
        \/ \E s \in SUBSET Ids : Write(s,seen,seen = stored)
        \/ \E s \in SUBSET Ids, valid \in BOOLEAN : Write(stored \cup s,stored,valid)
        \/ \E f \in SUBSET stored : /\ stars' = f
                                     /\ UNCHANGED <<stored, seen, prior, snapshot, success>>
Integrity == stars \subseteq stored /\ stored \subseteq Ids
NoLostUpdate == success => snapshot = prior
AtomicFailure == ~success => stored = prior
====================================================================
