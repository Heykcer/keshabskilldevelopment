import { initAccountModel } from "./Account";
import { initBranchModel } from "./Branch";
import { initCourseModel } from "./Course";
import { initMembershipModel } from "./Membership";

export function initModels() {
  const Account = initAccountModel();
  const Membership = initMembershipModel();
  const Branch = initBranchModel();
  const Course = initCourseModel();

  return {
    Account,
    Membership,
    Branch,
    Course,
  };
}
