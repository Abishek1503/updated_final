// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificateRegistry {
    struct Certificate {
        string ipfsHash;
        address issuer;
        uint256 issueDate;
        bool exists;
    }
    
    struct Institution {
        string institutionId;
        string name;
        bool isApproved;
        uint256 registrationDate;
    }
    
    mapping(string => Certificate) public certificates;
    mapping(address => bool) public authorizedIssuers;
    mapping(address => Institution) public institutions;
    mapping(address => bool) public admins;
    
    address public admin;
    
    event CertificateIssued(string indexed id, string ipfsHash, address indexed issuer);
    event CertificateVerified(string indexed id, address indexed issuer, bool isValid);
    event IssuerAuthorized(address indexed issuer);
    event InstitutionRegistered(address indexed wallet, string institutionId, string name);
    event InstitutionApproved(address indexed wallet);
    
    modifier onlyAdmin() {
        require(admins[msg.sender] || msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyAuthorizedIssuer() {
        require(authorizedIssuers[msg.sender], "Not authorized to issue certificates");
        _;
    }
    
    constructor() {
        admin = msg.sender;
        admins[msg.sender] = true;
        authorizedIssuers[msg.sender] = true;
    }
    
    function addAdmin(address _admin) external onlyAdmin {
        admins[_admin] = true;
    }
    
    function registerInstitution(
        string memory _institutionId, 
        string memory _name
    ) external {
        require(bytes(institutions[msg.sender].institutionId).length == 0, "Institution already registered");
        require(bytes(_institutionId).length > 0, "Institution ID required");
        require(bytes(_name).length > 0, "Institution name required");
        
        institutions[msg.sender] = Institution({
            institutionId: _institutionId,
            name: _name,
            isApproved: false,
            registrationDate: block.timestamp
        });
        
        emit InstitutionRegistered(msg.sender, _institutionId, _name);
    }
    
    function approveInstitution(address _institutionWallet) external onlyAdmin {
        require(bytes(institutions[_institutionWallet].institutionId).length > 0, "Institution not registered");
        institutions[_institutionWallet].isApproved = true;
        authorizedIssuers[_institutionWallet] = true;
        
        emit InstitutionApproved(_institutionWallet);
    }
    
    function isApprovedInstitution(address _wallet) external view returns (bool) {
        return institutions[_wallet].isApproved;
    }
    
    function getInstitution(address _wallet) external view returns (
        string memory institutionId,
        string memory name,
        bool isApproved,
        uint256 registrationDate
    ) {
        Institution memory inst = institutions[_wallet];
        return (inst.institutionId, inst.name, inst.isApproved, inst.registrationDate);
    }
    
    function authorizeIssuer(address _issuer) external onlyAdmin {
        authorizedIssuers[_issuer] = true;
        emit IssuerAuthorized(_issuer);
    }
    
    function issueCertificate(string memory _id, string memory _ipfsHash) 
        external 
        onlyAuthorizedIssuer 
    {
        require(!certificates[_id].exists, "Certificate ID already exists");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        certificates[_id] = Certificate({
            ipfsHash: _ipfsHash,
            issuer: msg.sender,
            issueDate: block.timestamp,
            exists: true
        });
        
        emit CertificateIssued(_id, _ipfsHash, msg.sender);
    }
    
    function verifyCertificate(string memory _id) 
        external 
        view 
        returns (string memory ipfsHash, address issuer, bool isValid, uint256 issueDate) 
    {
        Certificate memory cert = certificates[_id];
        return (cert.ipfsHash, cert.issuer, cert.exists, cert.issueDate);
    }
    
    function revokeCertificate(string memory _id) external onlyAdmin {
        require(certificates[_id].exists, "Certificate does not exist");
        delete certificates[_id];
    }
}