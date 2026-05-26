import Time "mo:core/Time";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Int "mo:core/Int";
import Order "mo:core/Order";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
    email : ?Text;
    phone : ?Text;
  };

  type CourtCase = {
    caseId : Text;
    title : Text;
    clientName : Text;
    opposingParty : Text;
    courtName : Text;
    caseNumber : Text;
    cnrNumber : ?Text;
    caseType : Text;
    filingDate : Time.Time;
    status : Text;
    stage : Text;
    nextHearingDate : ?Time.Time;
    notes : ?Text;
    hearingEventIds : [Text];
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  module CourtCase {
    public func compare(case1 : CourtCase, case2 : CourtCase) : Order.Order {
      switch (Text.compare(case1.title, case2.title)) {
        case (#equal) { Text.compare(case1.caseId, case2.caseId) };
        case (order) { order };
      };
    };
  };

  type HearingEvent = {
    eventId : Text;
    caseId : Text;
    hearingDate : Time.Time;
    purpose : Text;
    outcome : ?Text;
    nextDate : ?Time.Time;
    createdAt : Time.Time;
  };

  module HearingEvent {
    public func compare(event1 : HearingEvent, event2 : HearingEvent) : Order.Order {
      switch (Int.compare(event1.hearingDate, event2.hearingDate)) {
        case (#equal) { Text.compare(event1.eventId, event2.eventId) };
        case (order) { order };
      };
    };
  };

  type ExportResponse = {
    courtCases : [CourtCase];
    hearingEvents : [HearingEvent];
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let cases = Map.empty<Principal, Map.Map<Text, CourtCase>>();
  let hearings = Map.empty<Principal, Map.Map<Text, HearingEvent>>();

  // Export API
  public query ({ caller }) func export() : async ExportResponse {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access exports");
    };

    let courtCases = switch (cases.get(caller)) {
      case (null) { [] };
      case (?userCases) { userCases.values().toArray().sort() };
    };

    let hearingEvents = switch (hearings.get(caller)) {
      case (null) { [] };
      case (?userHearings) {
        userHearings.values().toArray().sort();
      };
    };

    { courtCases; hearingEvents };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Case CRUD operations
  public shared ({ caller }) func createCase(courtCase : CourtCase) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can create cases");
    };
    let userCases = switch (cases.get(caller)) {
      case (null) {
        let newCases = Map.empty<Text, CourtCase>();
        cases.add(caller, newCases);
        newCases;
      };
      case (?existingCases) { existingCases };
    };
    if (userCases.containsKey(courtCase.caseId)) {
      Runtime.trap("Case with this ID already exists");
    };
    userCases.add(courtCase.caseId, courtCase);
    courtCase.caseId;
  };

  public query ({ caller }) func getCase(caseId : Text) : async ?CourtCase {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access cases");
    };
    switch (cases.get(caller)) {
      case (null) { null };
      case (?userCases) { userCases.get(caseId) };
    };
  };

  public query ({ caller }) func getAllCases() : async [CourtCase] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access cases");
    };
    switch (cases.get(caller)) {
      case (null) { [] };
      case (?userCases) { userCases.values().toArray().sort() };
    };
  };

  public shared ({ caller }) func updateCase(updatedCase : CourtCase) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update cases");
    };
    switch (cases.get(caller)) {
      case (null) { Runtime.trap("Case not found") };
      case (?userCases) {
        switch (userCases.get(updatedCase.caseId)) {
          case (null) { Runtime.trap("Case not found") };
          case (?_) {
            userCases.add(updatedCase.caseId, updatedCase);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteCase(caseId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete cases");
    };
    switch (cases.get(caller)) {
      case (null) { Runtime.trap("Case not found") };
      case (?userCases) {
        if (not userCases.containsKey(caseId)) {
          Runtime.trap("Case not found");
        };
        userCases.remove(caseId);
      };
    };
  };

  // HearingEvent CRUD operations
  public shared ({ caller }) func addHearingEvent(event : HearingEvent) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can add hearing events");
    };

    // Verify the case belongs to the caller
    switch (cases.get(caller)) {
      case (null) { Runtime.trap("Associated case not found") };
      case (?userCases) {
        if (not userCases.containsKey(event.caseId)) {
          Runtime.trap("Associated case not found");
        };
      };
    };

    let userHearings = switch (hearings.get(caller)) {
      case (null) {
        let newHearings = Map.empty<Text, HearingEvent>();
        hearings.add(caller, newHearings);
        newHearings;
      };
      case (?existingHearings) { existingHearings };
    };
    if (userHearings.containsKey(event.eventId)) {
      Runtime.trap("Hearing event with this ID already exists");
    };
    userHearings.add(event.eventId, event);

    // Update case with new hearing event
    switch (cases.get(caller)) {
      case (null) { Runtime.trap("Associated case not found") };
      case (?userCases) {
        switch (userCases.get(event.caseId)) {
          case (null) { Runtime.trap("Associated case not found") };
          case (?courtCase) {
            let updatedHearingEventIds = courtCase.hearingEventIds.concat([event.eventId]);
            let updatedCase : CourtCase = {
              caseId = courtCase.caseId;
              title = courtCase.title;
              clientName = courtCase.clientName;
              opposingParty = courtCase.opposingParty;
              courtName = courtCase.courtName;
              caseNumber = courtCase.caseNumber;
              cnrNumber = courtCase.cnrNumber;
              caseType = courtCase.caseType;
              filingDate = courtCase.filingDate;
              status = courtCase.status;
              stage = courtCase.stage;
              nextHearingDate = courtCase.nextHearingDate;
              notes = courtCase.notes;
              hearingEventIds = updatedHearingEventIds;
              createdAt = courtCase.createdAt;
              updatedAt = courtCase.updatedAt;
            };
            userCases.add(event.caseId, updatedCase);
          };
        };
      };
    };
    event.eventId;
  };

  public query ({ caller }) func getHearingEvent(eventId : Text) : async ?HearingEvent {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access hearing events");
    };
    switch (hearings.get(caller)) {
      case (null) { null };
      case (?userHearings) { userHearings.get(eventId) };
    };
  };

  public query ({ caller }) func getHearingsForCase(caseId : Text) : async [HearingEvent] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access hearing events");
    };

    // Verify the case belongs to the caller
    switch (cases.get(caller)) {
      case (null) { return [] };
      case (?userCases) {
        if (not userCases.containsKey(caseId)) {
          return [];
        };
      };
    };

    switch (hearings.get(caller)) {
      case (null) { [] };
      case (?userHearings) {
        userHearings.values().toArray().filter(
          func(hearing) { hearing.caseId == caseId }
        ).sort();
      };
    };
  };

  public shared ({ caller }) func updateHearingEvent(updatedEvent : HearingEvent) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update hearing events");
    };
    switch (hearings.get(caller)) {
      case (null) { Runtime.trap("Hearing event not found") };
      case (?userHearings) {
        switch (userHearings.get(updatedEvent.eventId)) {
          case (null) { Runtime.trap("Hearing event not found") };
          case (?existingEvent) {
            // Verify the event still belongs to the same case owned by caller
            if (existingEvent.caseId != updatedEvent.caseId) {
              switch (cases.get(caller)) {
                case (null) { Runtime.trap("Cannot change case association: new case not found") };
                case (?userCases) {
                  if (not userCases.containsKey(updatedEvent.caseId)) {
                    Runtime.trap("Cannot change case association: new case not found");
                  };
                };
              };
            };
            userHearings.add(updatedEvent.eventId, updatedEvent);
          };
        };
      };
    };
  };

  public shared ({ caller }) func deleteHearingEvent(eventId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can delete hearing events");
    };
    switch (hearings.get(caller)) {
      case (null) { Runtime.trap("Hearing event not found") };
      case (?userHearings) {
        if (not userHearings.containsKey(eventId)) {
          Runtime.trap("Hearing event not found");
        };
        userHearings.remove(eventId);
      };
    };
  };
};
