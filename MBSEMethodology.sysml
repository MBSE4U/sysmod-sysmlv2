library package MBSEMethodology {
    doc
    /*
     * Definition of MBSE Methodology Concepts
     *
     * Version v5.1.8
     *
     * The metamodel of an MBSE environment: the methodology with its processes and methods, the roles that
     * perform them, the tools that facilitate them, the products they need and produce, and the capabilities
     * of the organization to which they contribute. The terms methodology, process, method and tool follow J. Estefan, T. Weilkiens:
     * MBSE Methodologies. Handbook of Model-Based Systems Engineering. Springer.
     * Other libraries build on it, e.g., ISO15288 (products and processes), SYSMOD (the SYSMOD steps
     * are methods) and DTFA (the Digital Thread Flow Analysis of an MBSE environment).
     *
     * Licensed under the Apache License, Version 2.0 (the "License");
     * you may not use this file except in compliance with the License.
     * You may obtain a copy of the License at
     *
     * http://www.apache.org/licenses/LICENSE-2.0
     *
     * Unless required by applicable law or agreed to in writing, software
     * distributed under the License is distributed on an "AS IS" BASIS,
     * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
     * See the License for the specific language governing permissions and
     * limitations under the License.
     *
     * Copyright 2026, MBSE4U, Tim Weilkiens
     */

    // ------------------------------------------------------------
    // MBSE Environment
    // ------------------------------------------------------------
    occurrence def MBSEEnvironment {
        doc /* The environment in which an organization, e.g., a company or a team, performs MBSE: its tools, its roles,
             * and the methodology that relates them. An environment can specialize another one, e.g., a team environment
             * specializes the company environment and redefines the methods as the team performs them.
             */
        part tools[*] : Tool {
            doc /* The tools available in the environment. */
        }
        part roles[*] : Role {
            doc /* The roles in the environment. */
        }
        part methodology : Methodology {
            doc /* The methodology applied in the environment. Its tools and roles are those of the environment. */
            part :>> tools :> MBSEEnvironment::tools;
            part :>> roles :> MBSEEnvironment::roles;
            item :>> capabilities :> MBSEEnvironment::capabilities;
        }
        item capabilities[*] : Capability {
            doc /* The capabilities that the organization needs in the environment. They include all capabilities that
                 * the organization units have (OrgUnit::capabilities) and the objectives of the methodology. A needed
                 * capability that no organization unit has is a capability gap.
                 */
        }
        occurrence rootProduct : Product {
            doc /* The top-level product developed in the environment, e.g., a SYSMOD project. */
        }
        analysis analyses[*] {
            doc /* Analyses of the MBSE environment, e.g., a Digital Thread Flow Analysis (library package DTFA) a capability
                 * assessment (SECapability) or a competency assessment (SECompetency).
                 */
        }
        part orgUnits[*] : OrgUnit {
            item :>> capabilities :> MBSEEnvironment::capabilities;
            doc /* The organization of the environment: its top-level organization units, e.g., the company and the
                 * external partners such as suppliers. The roles of the environment are assigned to them.
                 */
        }

        connection toolConnections [*] connect tools to methodology {
            doc /* Connects a tool of the environment to the methodology that uses it. */
        }
        connection roleConnection [*] connect roles to methodology {
            doc /* Connects a role of the environment to the methodology in which it acts. */
        }
        connection toolProductConnections[*] : ToolProductConnection {
            doc /* Connects a tool of the environment to a product for which it is the authoritative tool. The product is
                 * any product developed in the environment, e.g., a part of the rootProduct, so only the tool end is
                 * restricted to the tools of the environment.
                 */
            end part :>> tool :> MBSEEnvironment::tools;
        }

        view views[*] {
            doc /* The views associated with the environment. */
            derived ref part stakeholders[*] = viewpointSatisfactions.concerns.stakeholders;
        }
    }

    // ------------------------------------------------------------
    // Things
    // ------------------------------------------------------------
    // ------------------------------------------------------------
    // Organization
    // ------------------------------------------------------------
    // A simplified Organization Structure Metamodel (OMG OSM, bmi/06-11-02) for the modeling of processes: the
    // organization units and the roles assigned to them. OSM OrgUnit and BusinessFunction are OrgUnit (with its kind),
    // the OrgUnit hierarchy is subUnits, an OrgRelationship of type reports-to beside the hierarchy is reportsTo,
    // and an OrgPosition with its OrgAssignments is represented by the role assigned to the unit: the methodology
    // asks who performs a method, not which person holds which position. A LegalEntity such as a company or a supplier
    // is a top-level unit of kind company or externalPartner.

    enum def OrgUnitKind {
        doc /* The kind of an organization unit. */
        enum company { doc /* A legal entity that develops the system, e.g., the manufacturer (OSM Company). */ }
        enum division { doc /* A large part of a company, e.g., a business unit. */ }
        enum department { doc /* A permanent unit of a company or division, e.g., systems engineering. */ }
        enum team { doc /* A group that works together, permanent or for a project. */ }
        enum businessFunction { doc /* A functional capability across the structure, e.g., quality assurance (OSM BusinessFunction). */ }
        enum externalPartner { doc /* An organization outside the company, e.g., a supplier that develops a sub-project or a customer. */ }
    }

    part def OrgUnit {
        doc /* A unit of the organization in which the methodology is performed, e.g., a company, a department, a team,
             * a business function, or an external partner such as a supplier (OSM OrgUnit). Its roles are performed by
             * the people of the unit.
             */
        attribute kind : OrgUnitKind[0..1] {
            doc /* The kind of the unit, e.g., department or externalPartner. */
        }
        part subUnits[*] : OrgUnit {
            doc /* The units of which the unit consists, e.g., the departments of a company (the OSM hierarchy of OrgUnits). */
            item :>> capabilities :> OrgUnit::capabilities;
        }
        ref part assignedRoles[*] : Role {
            doc /* The roles assigned to the unit: the people of the unit take them on in the methodology (in OSM, the
                 * OrgPositions of the unit and the OrgAssignments of persons to them).
                 */
        }
        item capabilities[*] : Capability {
            doc /* The capabilities the unit has, including those of its sub-units. The competencies of its people are not capabilities of the unit; its
                 * roles require them (Role::requiredCompetencies).
                 */
        }
        ref part reportsTo[0..1] : OrgUnit {
            doc /* A reporting line besides the hierarchy of sub-units, e.g., a project team that reports to a
                 * steering board in a matrix organization (OSM OrgRelationship of type reports-to).
                 */
        }
    }

    item def Product {
        doc /* A work product that methodology behaviors need (inputs) and produce (outputs), e.g., a requirements
             * specification or an architecture description. A role owns it, and an authoritative tool holds its master data
             * (Tool::ownedProducts).
             */
        ref part owner : Role {
            doc /* The role that is responsible for the product (ProductOwnershipConnection). */
        }
        view productViews[*] {
            doc /* The views that present the product, e.g., the views of a SYSMOD project. */
        }
        ref modelElements[*] {
            doc /* The model elements that make up the product. */
        }
    }
    // ------------------------------------------------------------
    // Capabilities and competencies
    // ------------------------------------------------------------
    // Two different concepts, never interchangeable:
    //                  Capability                                   Competency
    //   belongs to     an organization or a team (OrgUnit)          a person who takes on a role (Role)
    //   question       What can the organization achieve?           What must a person know and be able to do?
    //   made of        people, processes and methods, tools         knowledge, skills and behavior
    //   level          of the capability (library SECapability)     of the person's proficiency (CompetencyLevel)
    //   relationship   requires competencies                        contributes to capabilities
    // A capability can be missing although the people are competent, e.g., without a process or a tool.

    enum def Maturity {
        doc /* How mature a capability or a competency is:
             * - zero: not present
             * - low: present in parts or only by individuals
             * - middle: present in most cases and mostly reliable
             * - high: present in all cases, reliable and continuously improved
             */
        zero;
        low;
        middle;
        high;
    }

    item def Capability {
        doc /* The ability of an organization or a team to achieve a desired effect under specified conditions,
             * independent of how it is achieved. It results from the integration of people with their competencies,
             * processes and methods, and tools; none of them alone is a capability. Methodology behaviors contribute to
             * it (providedCapabilities), tools enable it (enabledCapabilities), and it requires competencies
             * (requiredCompetencies). It is not a property of a person: that is a Competency.
             * A special kind of a capability is a specialization, a part of a capability is a subcapability. How well an
             * organization masters a capability is the result of an assessment (library package SECapability).
             */
        attribute desiredEffect : ScalarValues::String[0..1] {
            doc /* The outcome that the capability achieves, not the way to achieve it. */
        }
        attribute levelDescription : ScalarValues::String[0..1] {
            doc /* What the levels mean for this capability, e.g., what distinguishes "assisted" from "independent". */
        }
        attribute indicator : ScalarValues::String[0..1] {
            doc /* How to observe or measure that the capability is present, e.g., a product, a result or an observable behavior. */
        }
        attribute maturity : Maturity[0..1] {
            doc /* How mature the capability is in the organization: zero, low, middle or high. */
        }
        item subcapabilities[*] : Capability {
            doc /* The capabilities of which the capability consists. */
        }
        item requiredCapabilities[*] : Capability {
            doc /* The capabilities this capability depends on. */
        }
        item requiredCompetencies[*] : Competency {
            doc /* The competencies that people must bring in so that the organization can have the capability. */
        }
    }
    enum def CompetencyLevel :> ScalarValues::Integer {
        doc /* How well a person masters a competency:
             * - basic: knows the concepts and can follow the work of others
             * - assisted: does the work with help
             * - independent: does the work alone, also in new situations
             * - guiding: leads and teaches others
             * The levels do not measure capabilities.
             */
        basic = 1;
        assisted = 2;
        independent = 3;
        guiding = 4;
    }
    item def Competency {
        doc /* The knowledge, skills and behavior that a role requires of the people who take it on, e.g., requirements
             * definition or system architecting. A competency is a property of a person, not of an organization: that is a
             * Capability. The library package SECompetency contains the competencies that the SYSMOD roles need.
             */
        attribute levelDescription : ScalarValues::String[0..1] {
            doc /* What the levels mean for this competency, e.g., what distinguishes "assisted" from "independent". */
        }
        attribute indicator : ScalarValues::String[0..1] {
            doc /* How to observe or measure that the competency is present, e.g., a product, a result or an observable behavior. */
        }
        attribute maturity : Maturity[0..1] {
            doc /* How mature the competency is in the organization: zero, low, middle or high. */
        }
        attribute requiredLevel : CompetencyLevel[0..1] {
            doc /* The level at which the role requires the competency. The level of the people is the result of an
                 * assessment (SECompetency::CompetencyAssessment).
                 */
        }
    }
    part def Tool {
        doc /* An instrument that, applied to a method, can enhance the efficiency of the task.
             * Source: J. Estefan, T. Weilkiens: MBSE Methodologies. Handbook of Model-Based Systems Engineering. Springer.
             */

        item enabledCapabilities[*] : Capability {
            doc /* The capabilities the tool enables. The tool alone does not provide them: it needs people who master it
                 * and methods in which it is applied.
                 */
        }
        ref action facilitatesMethodologyBehaviors[1..*] : MethodologyBehavior {
            doc /* The processes and methods the tool facilitates (FacilitatesConnection). */
        }
        ref item ownedProducts[*] : Product {
            doc /* The products for which the tool is the authoritative tool: it holds their authoritative (master) data.
                 * The relationship is directed from the tool to the product; the product does not refer to its tool.
                 */
        }
    }
    part def Role {
        doc /* A set of responsibilities and competencies that a person or a group takes on in the methodology,
             * e.g., system architect or requirements engineer. A role performs methodology behaviors and owns products.
             */
        item requiredCompetencies[*] : Competency {
            doc /* The competencies the role requires of the people who take it on. A role has no capabilities. */
        }
        ref item responsibleForProducts[*] : Product {
            doc /* The products the role owns (ProductOwnershipConnection). */
        }
        ref action responsibleForMethodologyBehaviors[*] : MethodologyBehavior {
            doc /* The processes and methods the role is the primary performer of (ResponsibleForConnection). */
        }
        ref action supportsMethodologyBehaviors[*] : MethodologyBehavior {
            doc /* The processes and methods the role supports as an additional performer (SupportsConnection). */
        }
    }
    part def Methodology {
        doc /* A collection of related processes, methods and tools applied to a class of problems that all have something in common.
             * Source: J. Estefan, T. Weilkiens: MBSE Methodologies. Handbook of Model-Based Systems Engineering. Springer.
             */

        part tools[*] : Tool :> processes.allFacilitationTools {
            doc /* The tools of the methodology, including all tools that facilitate its processes. */
        }
        part roles[*] : Role :> processes.allPrimaryPerformers, processes.allAdditionalPerformers {
            doc /* The roles of the methodology, including all primary and additional performers of its processes. */
        }
        item products[*] : Product :> processes.allOutputs {
            doc /* The products of the methodology, including all outputs of its processes. */
        }
        action processes[*] : Process {
            doc /* The processes of the methodology. */
        }
        item capabilities[*] : Capability {
            doc /* The capabilities to which the methodology shall contribute: its objectives. */
        }

        connection responsibleFor[*] : ResponsibleForConnection
            connect roles to processes {
            doc /* A role is responsible for a process: its primary performer. */
        }
        connection supports[*] : SupportsConnection
            connect roles to processes {
            doc /* A role supports a process as an additional performer. */
        }
        connection productOwnership[*] : ProductOwnershipConnection
            connect roles to products {
            doc /* A role owns a product. */
        }
        connection facilitates[*] : FacilitatesConnection
            connect tools to processes {
            doc /* A tool facilitates a process. */
        }
    }

    // ------------------------------------------------------------
    // Behavior
    // ------------------------------------------------------------
    abstract action def MethodologyBehavior {
        doc /* The common base of processes and methods: a behavior with inputs and outputs (products), a primary
             * performer, additional performers and facilitation tools (roles and tools), and provided and required
             * capabilities. A methodology behavior is composed of subbehaviors; the "all" features collect the
             * respective features of the behavior and its direct subbehaviors.
             */
        attribute purpose : ScalarValues::String[0..1] {
            doc /* The purpose of the behavior: why it is performed and what it achieves for the project. */
        }
        derived ref item allInputs  : Product[0..*] = SequenceFunctions::union(inputs, subbehavior.allInputs) {
            doc /* The inputs of the behavior and of its subbehaviors. */
        }
        derived ref item allOutputs : Product[1..*] = SequenceFunctions::union(outputs, subbehavior.allOutputs) {
            doc /* The outputs of the behavior and of its subbehaviors. */
        }
        derived ref part allPrimaryPerformers[1..*] : Role = SequenceFunctions::union(primaryPerformer, subbehavior.primaryPerformer) {
            doc /* The primary performers of the behavior and of its direct subbehaviors. */
        }
        derived ref part allAdditionalPerformers[*] : Role = SequenceFunctions::union(additionalPerformers, subbehavior.additionalPerformers) {
            doc /* The additional performers of the behavior and of its direct subbehaviors. */
        }
        derived ref part allFacilitationTools[*] : Tool = SequenceFunctions::union(facilitationTools, subbehavior.facilitationTools) {
            doc /* The facilitation tools of the behavior and of its direct subbehaviors. */
        }

        ref item inputs  : Product[0..*] {
            doc /* The products the behavior requires. */
        }
        ref item outputs : Product[1..*] {
            doc /* The products the behavior produces. A methodology behavior produces at least one product. */
        }
        item providedCapabilities[*] : Capability {
            doc /* "provides": performing the behavior contributes to the capability of the organization. */
        }
        item requiredCapabilities[*] : Capability {
            doc /* "requires": the behavior can only be performed with the capability. */
        }
        derived item allProvidedCapabilities[*] : Capability = SequenceFunctions::union(providedCapabilities, subbehavior.allProvidedCapabilities) {
            doc /* The capabilities provided by the behavior and by its subbehaviors. */
        }
        derived item allRequiredCapabilities[*] : Capability = SequenceFunctions::union(requiredCapabilities, subbehavior.allRequiredCapabilities) {
            doc /* The capabilities required by the behavior and by its subbehaviors. */
        }
        ref part primaryPerformer : Role {
            doc /* The role that is responsible for the behavior. */
        }
        ref part additionalPerformers[*] : Role {
            doc /* The roles that support the behavior. */
        }
        ref part facilitationTools[*] : Tool {
            doc /* The tools that facilitate the behavior. */
        }

        view views[*] {
            doc /* The views associated with the behavior. */
            derived ref part stakeholders[*] = viewpointSatisfactions.concerns.stakeholders;
        }

        action subbehavior[0..*] : MethodologyBehavior :>> subactions {
            doc /* The processes and methods the behavior is composed of. */
        }
    }
    action def Method :> MethodologyBehavior {
        doc /* The techniques to perform a task.
             * Source: J. Estefan, T. Weilkiens: MBSE Methodologies. Handbook of Model-Based Systems Engineering. Springer.
             */
        action submethods : Method[0..*] :>> subbehavior {
            doc /* The methods the method is composed of. A method has no subprocesses. */
        }

        connection responsibleFor[*] : ResponsibleForConnection
            connect primaryPerformer to submethods {
            doc /* The primary performer of the method is responsible for its submethods. */
        }
        connection supports[*] : SupportsConnection
            connect additionalPerformers to submethods {
            doc /* The additional performers of the method support its submethods. */
        }
        connection productOwnership[*] : ProductOwnershipConnection
            connect primaryPerformer to submethods.allOutputs {
            doc /* The primary performer of the method owns the outputs of its submethods. */
        }
        connection facilitates[*] : FacilitatesConnection
            connect facilitationTools to submethods {
            doc /* The facilitation tools of the method facilitate its submethods. */
        }

    }
    action def Process :> MethodologyBehavior {
        doc /* A logical sequence of tasks performed to achieve a particular objective.
             * Source: J. Estefan, T. Weilkiens: MBSE Methodologies. Handbook of Model-Based Systems Engineering. Springer.
             */
        action subprocesses : Process[0..*] :> subbehavior {
            doc /* The processes the process is composed of. */
        }
        action submethods : Method[0..*] :> subbehavior {
            doc /* The methods that perform the tasks of the process. */
        }

        connection responsibleFor[*] : ResponsibleForConnection
            connect primaryPerformer to subbehavior {
            doc /* The primary performer of the process is responsible for its subprocesses and submethods. */
        }
        connection supports[*] : SupportsConnection
            connect additionalPerformers to subbehavior {
            doc /* The additional performers of the process support its subprocesses and submethods. */
        }
        connection productOwnership[*] : ProductOwnershipConnection
            connect primaryPerformer to subbehavior.allOutputs {
            doc /* The primary performer of the process owns the outputs of its subprocesses and submethods. */
        }
        connection facilitates[*] : FacilitatesConnection
            connect facilitationTools to subbehavior {
            doc /* The facilitation tools of the process facilitate its subprocesses and submethods. */
        }
    }

    // ------------------------------------------------------------
    // Connections
    // ------------------------------------------------------------
    connection def ResponsibleForConnection {
        doc /* A role is responsible for a methodology behavior: it is its primary performer. */
        end part primaryPerformer : Role crosses methododologyBehavior.primaryPerformer {
            doc /* The responsible role. */
        }
        end action methododologyBehavior : MethodologyBehavior crosses primaryPerformer.responsibleForMethodologyBehaviors {
            doc /* The process or method the role is responsible for. */
        }
    }
    connection def ProductOwnershipConnection {
        doc /* A role owns a product: it is responsible for its content. */
        end part owner : Role crosses product.owner {
            doc /* The owning role. */
        }
        end item product : Product crosses owner.responsibleForProducts {
            doc /* The owned product. */
        }
    }
    connection def SupportsConnection {
        doc /* A role supports a methodology behavior: it is an additional performer. */
        end part additionalPerformer : Role crosses additionalMethodologyBehavior.additionalPerformers {
            doc /* The supporting role. */
        }
        end action additionalMethodologyBehavior : MethodologyBehavior crosses additionalPerformer.supportsMethodologyBehaviors {
            doc /* The supported process or method. */
        }
    }
    connection def FacilitatesConnection {
        doc /* A tool facilitates a methodology behavior. */
        end part facilitationTool : Tool crosses facilitatedMethodologyBehavior.facilitationTools {
            doc /* The facilitating tool. */
        }
        end action facilitatedMethodologyBehavior : MethodologyBehavior crosses facilitationTool.facilitatesMethodologyBehaviors {
            doc /* The facilitated process or method. */
        }
    }
    connection def ToolProductConnection {
        doc /* A tool is the authoritative tool of a product: it holds its authoritative (master) data. The connection is
             * directed from the tool to the product (Tool::ownedProducts); the product does not refer to its tool.
             */
        end part tool : Tool {
            doc /* The authoritative tool. */
        }
        end item product : Product crosses tool.ownedProducts {
            doc /* The product whose master data the tool holds. */
        }
    }

    // ------------------------------------------------------------
    // Concepts taken from SPEM 2.0 and OMG OSM
    // ------------------------------------------------------------
    // Which concepts are taken from the Software & Systems Process Engineering Metamodel (OMG SPEM 2.0) and the
    // Organization Structure Metamodel (OMG OSM, bmi/06-11-02). The general view mbseMethodologyView shows them as notes.

    comment spemMethodology about Methodology
        /* SPEM 2.0: corresponds to a method library with its method content (task, role, work product and tool
         * definitions) and its processes.
         */
    comment spemMethod about MethodologyBehavior, Method
        /* SPEM 2.0: MethodologyBehavior corresponds to a work definition, Method to a task definition. */
    comment spemProcess about Process
        /* SPEM 2.0: corresponds to a process or an activity; its submethods and subprocesses form the breakdown
         * structure (task uses and nested activities).
         */
    comment spemRole about Role, ResponsibleForConnection, SupportsConnection, ProductOwnershipConnection
        /* SPEM 2.0: Role corresponds to a role definition. ResponsibleForConnection and SupportsConnection correspond to
         * the default task definition performer of kind primary and additional, ProductOwnershipConnection to the
         * default responsibility assignment of a work product to a role.
         */
    comment spemTool about Tool, FacilitatesConnection, ToolProductConnection
        /* SPEM 2.0: Tool corresponds to a tool definition: the tools a method uses (FacilitatesConnection) and the work
         * products a tool manages (ToolProductConnection, Tool::ownedProducts).
         */
    comment spemProduct about Product
        /* SPEM 2.0: corresponds to a work product definition (artifact, deliverable or outcome). The inputs and outputs
         * of a methodology behavior correspond to the task definition parameters with direction in and out.
         */
    comment osmOrgUnit about OrgUnit, OrgUnitKind
        /* OMG OSM, simplified: OrgUnit corresponds to an OSM OrgUnit, kind businessFunction to a BusinessFunction, kind
         * company or externalPartner to a LegalEntity. subUnits form the OrgUnit hierarchy, reportsTo is an
         * OrgRelationship of type reports-to, and assignedRoles stand for the OrgPositions of the unit and the
         * OrgAssignments of persons to them.
         */

    comment incoseCapability about Capability, Competency
        /* The distinction agrees with the one of the INCOSE Systems Engineering Competency Framework: organizations have
         * capabilities, individuals have competencies.
         */

    // ------------------------------------------------------------
    // Views
    // ------------------------------------------------------------
    view mbseMethodologyView : StandardViewDefinitions::GeneralView {
        doc /* The concepts of the MBSE methodology and their relationships as general view: the definitions of the
             * library with their features, the composite and reference features between them, the specializations,
             * and the connection definitions, with notes on their relationships to SPEM 2.0, OMG OSM and INCOSE (the comments
             * spem..., osm... and incose...). A rendering is doc/MBSEMethodologyView.svg.
             */
        expose MBSEMethodology::*;
        filter @SysML::Definition or @SysML::Comment;
    }
}
