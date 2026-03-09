import Array "mo:core/Array";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

actor {
  type ScoreEntry = {
    playerName : Text;
    lapTimeMs : Nat;
    date : Text;
  };

  module ScoreEntry {
    public func compare(entry1 : ScoreEntry, entry2 : ScoreEntry) : Order.Order {
      if (entry1.lapTimeMs < entry2.lapTimeMs) {
        #less;
      } else if (entry1.lapTimeMs > entry2.lapTimeMs) {
        #greater;
      } else {
        Text.compare(entry1.playerName, entry2.playerName);
      };
    };
  };

  let scores = List.empty<ScoreEntry>();
  let MAX_SCORES = 100;

  public shared ({ caller }) func submitScore(playerName : Text, lapTimeMs : Nat, date : Text) : async () {
    let score : ScoreEntry = {
      playerName;
      lapTimeMs;
      date;
    };
    scores.add(score);

    let sortedScores = scores.toArray().sort();
    scores.clear();
    for (i in sortedScores.keys()) {
      if (i < MAX_SCORES) {
        scores.add(sortedScores[i]);
      } else {
        Runtime.trap("Unexpected index out of bounds in submitScore");
      };
    };
  };

  public query ({ caller }) func getTopScores() : async [ScoreEntry] {
    let sortedScores = scores.toArray().sort();
    sortedScores.sliceToArray(0, if (sortedScores.size() >= 10) { 10 } else { sortedScores.size() });
  };
};
